import { z } from 'zod'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { getAdminUser } from '@/lib/auth/admin'
import { OrderList } from '@/components/admin/order-list'
import { orderStatusSchema, orderQueueSchema } from '@/lib/admin-order-workflow'

const pageSchema = z.coerce.number().int().min(1).max(100000).catch(1)
const PAGE_SIZE = 25

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; queue?: string; page?: string }>
}) {
  if (!(await getAdminUser())?.isAdmin) return notFound()
  const params = await searchParams
  const page = pageSchema.parse(params.page)
  const queue = orderQueueSchema.safeParse(params.queue).data
  const status = queue ? undefined : orderStatusSchema.safeParse(params.status).data
  const start = (page - 1) * PAGE_SIZE
  const supabase = createAdminClient()
  if (!supabase) return <OrderList orders={null} status={status} queue={queue} />

  let query = supabase.from('orders')
    .select('id, status, payment_method, payment_status, proof:payment_proof_path, customer_name, total, created_at', { count: 'exact' })
  if (queue === 'bank-review') {
    query = query.eq('payment_method', 'bank_transfer').eq('payment_status', 'unpaid')
      .not('payment_proof_path', 'is', null).in('status', ['pending', 'confirmed'])
  } else if (queue === 'ready-to-dispatch') {
    query = query.eq('status', 'confirmed')
      .or('and(payment_method.eq.cod,payment_status.neq.refunded),and(payment_method.eq.bank_transfer,payment_status.eq.paid)')
  } else if (status) {
    query = query.eq('status', status)
  }
  const { data, count, error } = await query
    .order('created_at', { ascending: !!queue })
    .order('id')
    .range(start, start + PAGE_SIZE - 1)

  if (error || !data || count == null) return <OrderList orders={null} status={status} queue={queue} />
  const orders = data.map(({ proof, ...order }) => ({ ...order, hasProof: !!proof }))
  return <OrderList orders={orders} count={count} status={status} queue={queue} page={page} hasNext={start + PAGE_SIZE < count} />
}
