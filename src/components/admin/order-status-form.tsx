'use client'

import { useLang } from '@/lib/i18n/language-context'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  updateOrderStatusAction,
  updatePaymentStatusAction,
} from '@/app/admin/orders/actions'

const ORDER_STATUSES = ['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'] as const
const PAYMENT_STATUSES = ['unpaid', 'paid', 'refunded'] as const

const STATUS_UR = {
  pending: 'زیر التواء', confirmed: 'تصدیق شدہ', dispatched: 'روانہ', delivered: 'موصول', cancelled: 'منسوخ',
  unpaid: 'غیر ادا شدہ', paid: 'ادا شدہ', refunded: 'رقم واپس کر دی گئی',
}

export function OrderStatusForm({
  orderId,
  currentStatus,
  currentPaymentStatus,
}: {
  orderId: string
  currentStatus: string
  currentPaymentStatus: string
}) {
  const { rtl, t } = useLang()
  const router = useRouter()
  const [status, setStatus] = useState(currentStatus)
  const [paymentStatus, setPaymentStatus] = useState(currentPaymentStatus)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setError('')
    setLoading(true)

    setSaved(false)
    try {
      const results: { error?: string }[] = await Promise.all([
        status !== currentStatus ? updateOrderStatusAction(orderId, status as typeof ORDER_STATUSES[number]) : Promise.resolve({}),
        paymentStatus !== currentPaymentStatus
          ? updatePaymentStatusAction(orderId, paymentStatus as typeof PAYMENT_STATUSES[number])
          : Promise.resolve({}),
      ])

      const firstError = results.find((r) => r.error)?.error
      if (firstError) setError(firstError)
      else setSaved(true)
      router.refresh()
    } catch {
      setError('Unable to confirm the update. Refresh to check the order before trying again.')
    } finally {
      setLoading(false)
    }
  }

  const hasChanges = status !== currentStatus || paymentStatus !== currentPaymentStatus

  return (
    <div className="space-y-4">
      {error ? (
        <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-foreground">{rtl ? 'آرڈر کی حالت' : 'Order status'}</span>
        <select
          disabled={loading}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {rtl ? STATUS_UR[s] : s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-foreground">{rtl ? 'ادائیگی کی حالت' : 'Payment status'}</span>
        <select
          disabled={loading}
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {rtl ? STATUS_UR[s] : s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </label>

      {saved && !hasChanges && <p role="status" className="text-sm text-success">{rtl ? 'تبدیلیاں محفوظ ہو گئیں' : 'Changes saved'}</p>}
      <Button onClick={handleSave} disabled={!hasChanges || loading} className="w-full">
        {loading ? t('admin.saving') : rtl ? 'تبدیلیاں محفوظ کریں' : 'Update status'}
      </Button>
    </div>
  )
}
