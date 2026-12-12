import { z } from 'zod'

export const orderStatusSchema = z.enum(['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'])
export const paymentStatusSchema = z.enum(['unpaid', 'paid', 'refunded'])
export const orderQueueSchema = z.enum(['bank-review', 'ready-to-dispatch'])

export const orderWorkflowUpdateSchema = z.object({
  orderId: z.string().uuid(),
  updatedAt: z.string().datetime({ offset: true }),
  status: orderStatusSchema,
  paymentStatus: paymentStatusSchema,
})

const urduStatuses: Record<string, string> = {
  pending: 'زیر التواء',
  confirmed: 'تصدیق شدہ',
  dispatched: 'روانہ',
  delivered: 'موصول',
  cancelled: 'منسوخ',
  unpaid: 'غیر ادا شدہ',
  paid: 'ادا شدہ',
  refunded: 'رقم واپس کر دی گئی',
}

export function adminOrderStatusLabel(value: string, urdu: boolean) {
  return (urdu ? urduStatuses[value] : undefined) ?? (value.charAt(0).toUpperCase() + value.slice(1))
}

export function allowedOrderStatuses(currentStatus: string): readonly string[] {
  switch (currentStatus) {
    case 'pending': return ['pending', 'confirmed', 'cancelled']
    case 'confirmed': return ['pending', 'confirmed', 'dispatched', 'cancelled']
    case 'dispatched': return ['dispatched', 'delivered']
    default: return [currentStatus]
  }
}
