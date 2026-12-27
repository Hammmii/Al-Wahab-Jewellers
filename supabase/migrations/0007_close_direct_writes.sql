-- 0007: close direct-write holes found in pre-merge review.
-- 1. Users could set their own profiles.is_admin. Only name and phone are writable by the user.
-- 2. Customers could insert orders, order items, and self-approved reviews directly.
--    Checkout and enquiries go through service-role server code, so these policies are not needed.
-- 3. Cancelling an order now returns its stock.

revoke insert, update on public.profiles from anon, authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

drop policy if exists "orders: customer create own" on public.orders;
drop policy if exists "order_items: customer create own" on public.order_items;
drop policy if exists "custom: anyone create" on public.custom_design_requests;
drop policy if exists "contact: anyone create" on public.contact_submissions;

drop policy if exists "reviews: verified buyer create" on public.reviews;
create policy "reviews: verified buyer create" on public.reviews for insert
  with check (customer_id = (select auth.uid()) and is_approved = false and private.is_verified_buyer(product_id));

create or replace function public.update_order_workflow(
  p_order_id uuid,
  p_actor_id uuid,
  p_expected_updated_at timestamptz,
  p_status public.order_status,
  p_payment_status public.payment_status
)
returns void
language plpgsql
set search_path = ''
as $function$
declare
  current_order public.orders%rowtype;
  item record;
begin
  if not exists (
    select 1 from public.profiles where id = p_actor_id and is_admin
  ) then
    raise exception 'order_workflow_forbidden';
  end if;

  select * into current_order
  from public.orders where id = p_order_id for update;

  if not found or current_order.updated_at is distinct from p_expected_updated_at then
    raise exception 'order_workflow_stale';
  end if;

  if p_status = current_order.status and p_payment_status = current_order.payment_status then
    return;
  end if;

  if current_order.status <> p_status and not (
    (current_order.status = 'pending' and p_status in ('confirmed', 'cancelled'))
    or (current_order.status = 'confirmed' and p_status in ('pending', 'dispatched', 'cancelled'))
    or (current_order.status = 'dispatched' and p_status = 'delivered')
  ) then
    raise exception 'order_workflow_transition';
  end if;

  if current_order.status <> p_status and p_status in ('dispatched', 'delivered') and (
    p_payment_status = 'refunded' or (current_order.payment_method = 'bank_transfer' and p_payment_status <> 'paid')
  ) then
    raise exception 'order_workflow_payment';
  end if;

  -- Cancelling returns the reserved stock. Cancelled is terminal, so this runs once per order.
  if p_status = 'cancelled' and current_order.status <> 'cancelled' then
    for item in
      select variant_id, quantity from public.order_items
      where order_id = p_order_id and variant_id is not null
    loop
      update public.product_variants
      set stock = stock + item.quantity
      where id = item.variant_id;
    end loop;
  end if;

  update public.orders
  set status = p_status, payment_status = p_payment_status
  where id = p_order_id;

  insert into public.order_status_events (
    order_id, actor_id, previous_status, status, previous_payment_status, payment_status
  ) values (
    p_order_id, p_actor_id, current_order.status, p_status,
    current_order.payment_status, p_payment_status
  );
end;
$function$;

revoke execute on function public.update_order_workflow(uuid, uuid, timestamptz, public.order_status, public.payment_status) from public, anon, authenticated;
grant execute on function public.update_order_workflow(uuid, uuid, timestamptz, public.order_status, public.payment_status) to service_role;
