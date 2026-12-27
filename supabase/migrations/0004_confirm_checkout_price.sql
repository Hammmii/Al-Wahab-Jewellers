-- Compare accepted prices while the same rows are locked for stock reservation.
create or replace function public.create_order(
  p_payment_method    payment_method,
  p_customer_name     text,
  p_phone             text,
  p_address           jsonb,
  p_items             jsonb,
  p_customer_id       uuid    default null,
  p_email             text    default null,
  p_notes             text    default null,
  p_payment_proof_path text   default null,
  p_payment_status    payment_status default 'unpaid'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id      uuid;
  v_subtotal      numeric(12,2) := 0;
  v_total         numeric(12,2) := 0;
  v_variant_ids   uuid[];
  item            jsonb;
  v_variant       record;
  v_product_name  text;
  v_line_total    numeric(12,2);
begin
  -- Extract variant ids so we can lock them in one statement.
  select array_agg((x->>'variant_id')::uuid)
  into v_variant_ids
  from jsonb_array_elements(p_items) as x;

  if coalesce(cardinality(v_variant_ids), 0) = 0
    or cardinality(v_variant_ids) <> (select count(distinct id) from unnest(v_variant_ids) as ids(id)) then
    raise exception 'invalid_order_items' using errcode = 'P0001';
  end if;

  -- Keep locks in a consistent order when carts share variants.
  perform 1
  from public.product_variants
  where id = any(v_variant_ids)
  order by id
  for update;

  -- First pass: validate existence + stock and compute the total.
  for item in select * from jsonb_array_elements(p_items) loop
    select v.* into v_variant
    from public.product_variants v
    join public.products p on p.id = v.product_id
    where v.id = (item->>'variant_id')::uuid
      and v.product_id = (item->>'product_id')::uuid
      and p.is_active;

    if v_variant is null then
      raise exception 'variant_not_found' using errcode = 'P0001';
    end if;

    if (item->>'quantity')::int is null or (item->>'quantity')::int <= 0 then
      raise exception 'invalid_order_items' using errcode = 'P0001';
    end if;

    -- Older deployments omit this field. The current checkout always supplies it.
    if item ? 'expected_price'
      and (item->>'expected_price')::numeric is distinct from v_variant.price then
      raise exception 'price_changed' using errcode = 'P0001';
    end if;

    if v_variant.stock < (item->>'quantity')::int then
      select p.name into v_product_name
      from public.products p
      where p.id = v_variant.product_id;

      raise exception 'insufficient_stock|%', v_product_name using errcode = 'P0001';
    end if;

    v_line_total := v_variant.price * (item->>'quantity')::int;
    v_subtotal   := v_subtotal + v_line_total;
  end loop;

  v_total := v_subtotal;

  -- Insert the order with the DB-computed total.
  insert into public.orders (
    customer_id,
    status,
    payment_method,
    payment_status,
    customer_name,
    phone,
    email,
    address,
    subtotal,
    total,
    notes,
    payment_proof_path
  ) values (
    p_customer_id,
    'pending',
    p_payment_method,
    p_payment_status,
    p_customer_name,
    p_phone,
    p_email,
    p_address,
    v_subtotal,
    v_total,
    p_notes,
    p_payment_proof_path
  ) returning id into v_order_id;

  -- Insert order items using authoritative prices and product names.
  for item in select * from jsonb_array_elements(p_items) loop
    select * into v_variant
    from public.product_variants
    where id = (item->>'variant_id')::uuid;

    select p.name into v_product_name
    from public.products p
    where p.id = v_variant.product_id;

    v_line_total := v_variant.price * (item->>'quantity')::int;

    insert into public.order_items (
      order_id,
      product_id,
      variant_id,
      name_snapshot,
      price_snapshot,
      quantity,
      line_total
    ) values (
      v_order_id,
      v_variant.product_id,
      v_variant.id,
      v_product_name,
      v_variant.price,
      (item->>'quantity')::int,
      v_line_total
    );
  end loop;

  -- Decrement stock now that the order is safely written.
  for item in select * from jsonb_array_elements(p_items) loop
    update public.product_variants
    set stock = stock - (item->>'quantity')::int
    where id = (item->>'variant_id')::uuid;
  end loop;

  return v_order_id;
end;
$$;

-- Only the server checkout should be able to write orders through this function.
revoke execute on function public.create_order(
  payment_method, text, text, jsonb, jsonb, uuid, text, text, text, payment_status
) from public, anon, authenticated;

grant execute on function public.create_order(
  payment_method, text, text, jsonb, jsonb, uuid, text, text, text, payment_status
) to service_role;
