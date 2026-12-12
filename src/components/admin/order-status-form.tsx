'use client'

import { useLang } from '@/lib/i18n/language-context'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { updateOrderWorkflowAction } from '@/app/admin/orders/actions'
import { adminOrderStatusLabel, allowedOrderStatuses, orderStatusSchema, paymentStatusSchema } from '@/lib/admin-order-workflow'

const errors = {
  unauthorized: ['You do not have access to update this order.', 'آپ کو اس آرڈر میں تبدیلی کی اجازت نہیں۔'],
  unavailable: ['Could not save. Refresh and check the order before trying again.', 'تبدیلی محفوظ نہیں ہوئی۔ دوبارہ کوشش سے پہلے صفحہ تازہ کریں۔'],
  invalid: ['Select a valid order and payment status.', 'آرڈر اور ادائیگی کی درست حالت منتخب کریں۔'],
  stale: ['This order was updated. Refresh and review the latest details before saving.', 'یہ آرڈر تبدیل ہو چکا ہے۔ محفوظ کرنے سے پہلے تازہ تفصیل دیکھیں۔'],
  transition: ['This order cannot move to that status from its current stage.', 'آرڈر اپنی موجودہ حالت سے منتخب حالت میں منتقل نہیں ہو سکتا۔'],
  payment: ['Check the payment status before progressing this order. Bank transfers must be paid, and refunded orders cannot be dispatched.', 'آرڈر آگے بڑھانے سے پہلے ادائیگی کی حالت دیکھیں۔ بینک ادائیگی کی تصدیق ضروری ہے اور واپس کی گئی رقم والا آرڈر روانہ نہیں ہو سکتا۔'],
} as const

export function OrderStatusForm({
  orderId,
  currentStatus,
  currentPaymentStatus,
  paymentMethod,
  updatedAt,
}: {
  orderId: string
  currentStatus: string
  currentPaymentStatus: string
  paymentMethod: string
  updatedAt: string
}) {
  const { rtl, t } = useLang()
  const router = useRouter()
  const [status, setStatus] = useState(currentStatus)
  const [paymentStatus, setPaymentStatus] = useState(currentPaymentStatus)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<keyof typeof errors | null>(null)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setError(null)
    setLoading(true)
    setSaved(false)
    try {
      const result = await updateOrderWorkflowAction({ orderId, status, paymentStatus, updatedAt })
      if (result.error) setError(result.error)
      else {
        setSaved(true)
        router.refresh()
      }
    } catch {
      setError('unavailable')
    } finally {
      setLoading(false)
    }
  }

  const hasChanges = status !== currentStatus || paymentStatus !== currentPaymentStatus
  const cancelsOrder = status === 'cancelled' && status !== currentStatus
  const needsPayment = status !== currentStatus && (status === 'dispatched' || status === 'delivered') &&
    (paymentStatus === 'refunded' || (paymentMethod === 'bank_transfer' && paymentStatus !== 'paid'))
  const isUnavailable = loading || (saved && hasChanges)

  return (
    <div className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-foreground">{rtl ? 'آرڈر کی حالت' : 'Order status'}</span>
        <select
          disabled={isUnavailable}
          value={status}
          onChange={(event) => { setSaved(false); setStatus(event.target.value) }}
          className="flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          {orderStatusSchema.options.map((value) => (
            <option key={value} value={value} disabled={!allowedOrderStatuses(currentStatus).includes(value)}>
              {adminOrderStatusLabel(value, rtl)}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-foreground">{rtl ? 'ادائیگی کی حالت' : 'Payment status'}</span>
        <select
          disabled={isUnavailable}
          value={paymentStatus}
          onChange={(event) => { setSaved(false); setPaymentStatus(event.target.value) }}
          className="flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          {paymentStatusSchema.options.map((value) => (
            <option key={value} value={value}>{adminOrderStatusLabel(value, rtl)}</option>
          ))}
        </select>
      </label>

      {cancelsOrder && (
        <p className="rounded-md border border-border p-3 text-sm text-muted-foreground">
          {rtl ? 'آرڈر منسوخ کرنے کے بعد اسٹاک اور ادائیگی الگ سے چیک کریں۔' : 'After cancelling, reconcile any reserved stock and payment separately.'}
        </p>
      )}
      {paymentStatus === 'refunded' && paymentStatus !== currentPaymentStatus && (
        <p className="text-sm text-muted-foreground">
          {rtl ? 'یہ انتخاب پہلے سے واپس کی گئی رقم کا ریکارڈ ہے۔' : 'Use this status after issuing the refund separately.'}
        </p>
      )}
      {needsPayment && <p role="status" className="text-sm text-muted-foreground">{errors.payment[rtl ? 1 : 0]}</p>}
      {error && (
        <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {errors[error][rtl ? 1 : 0]}
          {error === 'stale' && (
            <Button variant="outline" className="mt-2 w-full" onClick={() => router.refresh()}>
              {rtl ? 'تازہ تفصیل دیکھیں' : 'Load latest order'}
            </Button>
          )}
        </div>
      )}
      {saved && <p role="status" className="text-sm text-success">{rtl ? 'تبدیلیاں محفوظ ہو گئیں' : 'Changes saved'}</p>}
      <Button onClick={handleSave} disabled={!hasChanges || isUnavailable || needsPayment || error === 'stale'} className="w-full">
        {loading ? t('admin.saving') : cancelsOrder ? (rtl ? 'آرڈر منسوخ کریں' : 'Cancel order') : rtl ? 'تبدیلیاں محفوظ کریں' : 'Save changes'}
      </Button>
    </div>
  )
}
