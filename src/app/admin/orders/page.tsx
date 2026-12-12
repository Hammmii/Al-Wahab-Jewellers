import { z } from 'zod'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { getAdminUser } from '@/lib/auth/admin'
import { OrderList } from '@/components/admin/order-list'

const statusSchema = z.enum(['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'])
const pageSchema = z.coerce.number().int().min(1).max(100000).catch(1)
const PAGE_SIZE = 25

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>
}) {
  if (!(await getAdminUser())?.isAdmin) return notFound()
  const params = await searchParams
  const page = pageSchema.parse(params.page)
  const status = statusSchema.safeParse(params.status).data
  const start = (page - 1) * PAGE_SIZE
  const supabase = createAdminClient()
  if (!supabase) return <OrderList orders={null} />

  let query = supabase.from('orders')
    .select('id, status, payment_method, customer_name, total, created_at', { count: 'exact' })
  if (status) query = query.eq('status', status)
  const { data, count, error } = await query
    .order('created_at', { ascending: false })
    .order('id')
    .range(start, start + PAGE_SIZE - 1)

  if (error || !data || count == null) return <OrderList orders={null} />
  return <OrderList orders={data} count={count} status={status} page={page} hasNext={start + PAGE_SIZE < count} />
}
