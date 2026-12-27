-- Record who changed fulfilment and payment and keep both changes atomic.
create table public.order_status_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  previous_status public.order_status not null,
  status public.order_status not null,
  previous_payment_status public.payment_status not null,
  payment_status public.payment_status not null,
  created_at timestamptz not null default now()
);

alter table public.order_status_events enable row level security;
revoke all on public.order_status_events from public, anon, authenticated;
grant select on public.order_status_events to authenticated;
grant select, insert on public.order_status_events to service_role;
create policy "order status events: admin read"
  on public.order_status_events for select to authenticated using (public.is_admin());
create index order_status_events_order_idx
  on public.order_status_events (order_id, created_at desc);
create index orders_bank_proof_review_idx
  on public.orders (created_at, id)
  where payment_method = 'bank_transfer'
    and payment_status = 'unpaid'
    and payment_proof_path is not null
    and status in ('pending', 'confirmed');

create or replace function public.update_order_workflow(
  p_order_id uuid,
  p_actor_id uuid,
  p_expected_updated_at timestamptz,
  p_status public.order_status,
  p_payment_status public.payment_status
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_order public.orders%rowtype;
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
$$;

revoke execute on function public.update_order_workflow(
  uuid, uuid, timestamptz, public.order_status, public.payment_status
) from public, anon, authenticated;
grant execute on function public.update_order_workflow(
  uuid, uuid, timestamptz, public.order_status, public.payment_status
) to service_role;
