-- 0006: security advisor fixes and RLS performance.
-- Helpers move to a private schema that the API does not expose.
-- Policies call auth.uid() through (select ...) so it is evaluated once per query.
-- Admin write policies are split per action so public reads do not evaluate two policies.

alter view public.current_gold_rates set (security_invoker = true);

revoke execute on function public.handle_new_user() from public, anon, authenticated;

alter function public.set_updated_at() set search_path = '';

create schema if not exists extensions;
alter extension pg_trgm set schema extensions;
grant usage on schema extensions to anon, authenticated, service_role;

create schema if not exists private;
grant usage on schema private to anon, authenticated, service_role;

alter function public.is_admin() set schema private;
alter function public.is_verified_buyer(uuid) set schema private;

drop policy "profiles: read own or admin" on public.profiles;
drop policy "profiles: update own" on public.profiles;
create policy "profiles: read own or admin" on public.profiles for select
  using ((select auth.uid()) = id or private.is_admin());
create policy "profiles: update own" on public.profiles for update
  using ((select auth.uid()) = id);

drop policy "categories: admin write" on public.categories;
create policy "categories: admin insert" on public.categories for insert with check (private.is_admin());
create policy "categories: admin update" on public.categories for update using (private.is_admin()) with check (private.is_admin());
create policy "categories: admin delete" on public.categories for delete using (private.is_admin());

drop policy "collections: admin write" on public.collections;
create policy "collections: admin insert" on public.collections for insert with check (private.is_admin());
create policy "collections: admin update" on public.collections for update using (private.is_admin()) with check (private.is_admin());
create policy "collections: admin delete" on public.collections for delete using (private.is_admin());

drop policy "products: public read active" on public.products;
drop policy "products: admin write" on public.products;
create policy "products: public read active" on public.products for select using (is_active or private.is_admin());
create policy "products: admin insert" on public.products for insert with check (private.is_admin());
create policy "products: admin update" on public.products for update using (private.is_admin()) with check (private.is_admin());
create policy "products: admin delete" on public.products for delete using (private.is_admin());

drop policy "variants: public read" on public.product_variants;
drop policy "variants: admin write" on public.product_variants;
create policy "variants: public read" on public.product_variants for select
  using (exists (select 1 from public.products p where p.id = product_id and (p.is_active or private.is_admin())));
create policy "variants: admin insert" on public.product_variants for insert with check (private.is_admin());
create policy "variants: admin update" on public.product_variants for update using (private.is_admin()) with check (private.is_admin());
create policy "variants: admin delete" on public.product_variants for delete using (private.is_admin());

drop policy "images: public read" on public.product_images;
drop policy "images: admin write" on public.product_images;
create policy "images: public read" on public.product_images for select
  using (exists (select 1 from public.products p where p.id = product_id and (p.is_active or private.is_admin())));
create policy "images: admin insert" on public.product_images for insert with check (private.is_admin());
create policy "images: admin update" on public.product_images for update using (private.is_admin()) with check (private.is_admin());
create policy "images: admin delete" on public.product_images for delete using (private.is_admin());

drop policy "gold_rates: admin write" on public.gold_rates;
create policy "gold_rates: admin insert" on public.gold_rates for insert with check (private.is_admin());
create policy "gold_rates: admin update" on public.gold_rates for update using (private.is_admin()) with check (private.is_admin());
create policy "gold_rates: admin delete" on public.gold_rates for delete using (private.is_admin());

drop policy "orders: read own or admin" on public.orders;
drop policy "orders: customer create own" on public.orders;
drop policy "orders: admin update" on public.orders;
create policy "orders: read own or admin" on public.orders for select
  using (customer_id = (select auth.uid()) or private.is_admin());
create policy "orders: customer create own" on public.orders for insert
  with check (customer_id is null or customer_id = (select auth.uid()));
create policy "orders: admin update" on public.orders for update using (private.is_admin());

drop policy "order_items: read own or admin" on public.order_items;
drop policy "order_items: customer create own" on public.order_items;
create policy "order_items: read own or admin" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.customer_id = (select auth.uid()) or private.is_admin())));
create policy "order_items: customer create own" on public.order_items for insert
  with check (exists (select 1 from public.orders o where o.id = order_id and (o.customer_id is null or o.customer_id = (select auth.uid()))));

drop policy "custom: read own or admin" on public.custom_design_requests;
drop policy "custom: anyone create" on public.custom_design_requests;
drop policy "custom: admin update" on public.custom_design_requests;
create policy "custom: read own or admin" on public.custom_design_requests for select
  using (customer_id = (select auth.uid()) or private.is_admin());
create policy "custom: anyone create" on public.custom_design_requests for insert
  with check (customer_id is null or customer_id = (select auth.uid()));
create policy "custom: admin update" on public.custom_design_requests for update using (private.is_admin());

drop policy "contact: admin read" on public.contact_submissions;
drop policy "contact: admin update" on public.contact_submissions;
create policy "contact: admin read" on public.contact_submissions for select using (private.is_admin());
create policy "contact: admin update" on public.contact_submissions for update using (private.is_admin());

drop policy "reviews: public read approved (+ own)" on public.reviews;
drop policy "reviews: verified buyer create" on public.reviews;
drop policy "reviews: admin update" on public.reviews;
create policy "reviews: public read approved (+ own)" on public.reviews for select
  using (is_approved or customer_id = (select auth.uid()) or private.is_admin());
create policy "reviews: verified buyer create" on public.reviews for insert
  with check (customer_id = (select auth.uid()) and private.is_verified_buyer(product_id));
create policy "reviews: admin update" on public.reviews for update using (private.is_admin());

drop policy "order status events: admin read" on public.order_status_events;
create policy "order status events: admin read" on public.order_status_events for select to authenticated using (private.is_admin());

create index if not exists custom_design_requests_customer_idx on public.custom_design_requests (customer_id);
create index if not exists gold_rates_set_by_idx on public.gold_rates (set_by);
create index if not exists order_items_variant_idx on public.order_items (variant_id);
create index if not exists order_status_events_actor_idx on public.order_status_events (actor_id);
