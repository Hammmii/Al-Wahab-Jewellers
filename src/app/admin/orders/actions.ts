'use server'

import { revalidatePath } from 'next/cache'
import { orderWorkflowUpdateSchema } from '@/lib/admin-order-workflow'
import { getAdminUser } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'

type UpdateOrderResult = {
  error?: 'unauthorized' | 'unavailable' | 'invalid' | 'stale' | 'transition' | 'payment'
}

export async function updateOrderWorkflowAction(input: unknown): Promise<UpdateOrderResult> {
  const user = await getAdminUser()
  if (!user?.isAdmin) return { error: 'unauthorized' }

  const parsed = orderWorkflowUpdateSchema.safeParse(input)
  if (!parsed.success) return { error: 'invalid' }
  const { orderId, updatedAt, status, paymentStatus } = parsed.data

  const supabase = createAdminClient()
  if (!supabase) return { error: 'unavailable' }

  const { error } = await supabase.rpc('update_order_workflow', {
    p_order_id: orderId,
    p_actor_id: user.id,
    p_expected_updated_at: updatedAt,
    p_status: status,
    p_payment_status: paymentStatus,
  })
  if (error) {
    switch (error.message) {
      case 'order_workflow_forbidden': return { error: 'unauthorized' }
      case 'order_workflow_stale': return { error: 'stale' }
      case 'order_workflow_transition': return { error: 'transition' }
      case 'order_workflow_payment': return { error: 'payment' }
      default: return { error: 'unavailable' }
    }
  }

  revalidatePath('/admin')
  revalidatePath('/admin/orders')
  revalidatePath(`/admin/orders/${orderId}`)
  return {}
}
