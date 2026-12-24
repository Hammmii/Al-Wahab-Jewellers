'use client'

import Link from 'next/link'
import { ChevronRight, FileCheck2, PackageCheck } from 'lucide-react'
import { useState } from 'react'
import { useLang } from '@/lib/i18n/language-context'
import { formatPKR, formatDate } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { OrdersEmpty, OrdersHeading } from './admin-copy'
import { adminOrderStatusLabel, orderStatusSchema } from '@/lib/admin-order-workflow'

interface OrderRow {
  id: string
  status: string
  payment_method: string
  payment_status: string
  hasProof: boolean
  customer_name: string
  total: number
  created_at: string
}

export function OrderList({ orders, count = 0, status = '', queue, page = 1, hasNext }: {
  orders: OrderRow[] | null
  count?: number
  status?: string
  queue?: 'bank-review' | 'ready-to-dispatch'
  page?: number
  hasNext?: boolean
}) {
  const { t, rtl } = useLang()
  const label = (value: string) => adminOrderStatusLabel(value, rtl)
  const [search, setSearch] = useState('')
  // Filters only the orders already loaded on this page.
  const term = search.trim().replace(/^#/, '').toLowerCase()
  const visible = (orders ?? []).filter((order) =>
    !term || order.customer_name.toLowerCase().includes(term) || order.id.slice(0, 8).toLowerCase().includes(term))
  const pageUrl = (number: number) => {
    const params = new URLSearchParams({ page: String(number) })
    if (queue) params.set('queue', queue)
    else if (status) params.set('status', status)
    return `/admin/orders?${params}`
  }
  return (
    <>
      {orders ? <OrdersHeading count={count} /> : <h1 className="font-headline text-3xl">{t('admin.ordersNav')}</h1>}
      <nav className="mb-5 mt-6 grid gap-3 sm:grid-cols-2" aria-label={rtl ? 'کام کی فہرستیں' : 'Work queues'}>
        {([
          ['bank-review', FileCheck2, rtl ? 'بینک رسیدیں چیک کریں' : 'Review bank proofs', rtl ? 'غیر تصدیق شدہ بینک ادائیگیاں' : 'Submitted proofs with payment still unverified'],
          ['ready-to-dispatch', PackageCheck, rtl ? 'روانگی کے لیے تیار' : 'Ready to dispatch', rtl ? 'تصدیق شدہ کیش یا ادا شدہ بینک آرڈرز' : 'Confirmed cash on delivery or verified bank orders'],
        ] as const).map(([value, Icon, title, detail]) => (
          <Link key={value} href={`/admin/orders?queue=${value}`} aria-current={queue === value ? 'page' : undefined}
            className={`flex min-w-0 items-start gap-3 rounded-xl border p-4 hover:border-primary ${queue === value ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}>
            <Icon aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
            <span>
              <strong className="block font-medium">{title}</strong>
              <span className="text-sm text-muted-foreground">{detail}</span>
            </span>
          </Link>
        ))}
      </nav>
      <nav className="my-5 flex flex-wrap gap-2" aria-label={t('admin.colStatus')}>
        {['', ...orderStatusSchema.options].map((value) => {
          const active = !queue && status === value
          return (
            <Button key={value} asChild variant={active ? 'default' : 'outline'} className="px-3">
              <Link href={value ? '/admin/orders?status=' + value : '/admin/orders'} aria-current={active ? 'page' : undefined}>
                {value ? label(value) : rtl ? 'تمام' : 'All'}
              </Link>
            </Button>
          )
        })}
      </nav>
      {!orders ? (
        <div role="alert">
          <p>{rtl ? 'آرڈرز لوڈ نہیں ہو سکے' : 'Orders could not be loaded.'}</p>
          <Button className="mt-3" onClick={() => window.location.reload()}>{rtl ? 'دوبارہ کوشش کریں' : 'Try again'}</Button>
        </div>
      ) : (
        <>
          {orders.length === 0 && (!queue && !status && page === 1 ? <OrdersEmpty /> : (
            <p className="py-6 text-muted-foreground">{rtl ? 'اس فہرست میں کوئی آرڈر نہیں ہے۔' : 'No orders match this view.'}</p>
          ))}
          {orders.length > 0 && (
            <label className="mb-4 block">
              <span className="mb-1.5 block text-sm font-medium text-foreground">
                {/* ur: needs native review */}
                {rtl ? 'اس صفحے پر آرڈر نمبر یا نام تلاش کریں' : 'Search this page by order number or name'}
              </span>
              <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
            </label>
          )}
          {orders.length > 0 && visible.length === 0 && (
            <p role="status" className="py-6 text-muted-foreground">
              {/* ur: needs native review */}
              {rtl ? 'اس صفحے پر کوئی ملتا جلتا آرڈر نہیں۔' : 'No matching order on this page.'}
            </p>
          )}
          <ul className="divide-y divide-border rounded-xl bg-card">
            {visible.map((order) => {
              const bank = order.payment_method === 'bank_transfer'
              return (
                <li key={order.id}>
                  <Link href={'/admin/orders/' + order.id} className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-lg p-4 text-sm hover:bg-secondary sm:grid-cols-[1fr_1fr_1fr_auto_auto]">
                    <span className="min-w-0 break-words">
                      <bdi className="block text-base font-medium">{order.customer_name}</bdi>
                      <bdi className="block font-mono text-xs text-primary">#{order.id.slice(0, 8).toUpperCase()}</bdi>
                    </span>
                    <span className="text-muted-foreground">
                      <span className="block font-medium text-foreground">{label(order.status)}</span>
                      {formatDate(order.created_at)}
                    </span>
                    <span className="text-muted-foreground">
                      <span className="block font-medium text-foreground">{label(order.payment_status)}</span>
                      {bank && order.payment_status === 'unpaid' ? (
                        order.hasProof ? (rtl ? 'رسید چیک کریں' : 'Proof to review') : (rtl ? 'رسید دستیاب نہیں' : 'No proof submitted')
                      ) : t(bank ? 'admin.bankShort' : 'admin.codShort')}
                    </span>
                    <bdi className="font-medium text-foreground sm:text-end">{formatPKR(order.total)}</bdi>
                    <ChevronRight aria-hidden="true" size={18} className="hidden justify-self-end text-primary sm:block rtl:rotate-180" />
                  </Link>
                </li>
              )
            })}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            {page > 1 && <Button asChild variant="outline"><Link href={pageUrl(page - 1)}>{rtl ? 'پچھلا' : 'Previous'}</Link></Button>}
            {hasNext && <Button asChild variant="outline"><Link href={pageUrl(page + 1)}>{rtl ? 'اگلا' : 'Next'}</Link></Button>}
          </div>
        </>
      )}
    </>
  )
}
