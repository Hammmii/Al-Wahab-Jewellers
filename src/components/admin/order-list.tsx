'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { useLang } from '@/lib/i18n/language-context'
import { formatPKR, formatDate } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { OrdersEmpty, OrdersHeading } from './admin-copy'

interface OrderRow {
  id: string
  status: string
  payment_method: string
  customer_name: string
  total: number
  created_at: string
}

const labels: Record<string, string> = {
  pending: 'زیر التواء',
  confirmed: 'تصدیق شدہ',
  dispatched: 'روانہ',
  delivered: 'موصول',
  cancelled: 'منسوخ',
}

export function OrderList({ orders, count = 0, status = '', page = 1, hasNext }: {
  orders: OrderRow[] | null
  count?: number
  status?: string
  page?: number
  hasNext?: boolean
}) {
  const { t, rtl } = useLang()
  const label = (value: string) => rtl ? labels[value] ?? value : value
  const pageUrl = (number: number) => `/admin/orders?page=${number}&status=${status}`
  if (!orders) return (
    <div role="alert">
      <p>{rtl ? 'آرڈرز لوڈ نہیں ہو سکے' : 'Orders could not be loaded.'}</p>
      <Button className="mt-3" onClick={() => window.location.reload()}>{rtl ? 'دوبارہ کوشش کریں' : 'Try again'}</Button>
    </div>
  )
  return (
    <>
      <OrdersHeading count={count} />
      <nav className="my-5 flex flex-wrap gap-2" aria-label={t('admin.colStatus')}>
        {['', ...Object.keys(labels)].map((value) => (
          <Button key={value} asChild variant={status === value ? 'default' : 'outline'} className="px-3 capitalize">
            <Link href={value ? '/admin/orders?status=' + value : '/admin/orders'} aria-current={status === value ? 'page' : undefined}>
              {value ? label(value) : rtl ? 'تمام' : 'All'}
            </Link>
          </Button>
        ))}
      </nav>
      {orders.length === 0 && (!status && page === 1 ? <OrdersEmpty /> : (
        <p className="py-6 text-muted-foreground">{rtl ? 'کوئی آرڈر نہیں ملا' : 'No matching orders on this page.'}</p>
      ))}
      <ul className="divide-y divide-border rounded-xl bg-card">
        {orders.map((order) => (
          <li key={order.id}>
            <Link href={'/admin/orders/' + order.id} className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-lg p-4 text-sm hover:bg-secondary sm:grid-cols-[1fr_1fr_auto_auto]">
              <span className="min-w-0 break-words">
                <bdi className="block text-base font-medium">{order.customer_name}</bdi>
                <span className="font-mono text-xs text-primary">#{order.id.slice(0, 8).toUpperCase()}</span>
              </span>
              <span className="text-muted-foreground">
                <span className="block capitalize text-foreground">{label(order.status)}</span>
                {formatDate(order.created_at)}
              </span>
              <span className="text-muted-foreground sm:text-end">
                <bdi className="block font-medium text-foreground">{formatPKR(order.total)}</bdi>
                {t(order.payment_method === 'cod' ? 'admin.codShort' : 'admin.bankShort')}
              </span>
              <ChevronRight size={18} className="justify-self-end text-primary rtl:rotate-180" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap gap-2">
        {page > 1 && <Button asChild variant="outline"><Link href={pageUrl(page - 1)}>{rtl ? 'پچھلا' : 'Previous'}</Link></Button>}
        {hasNext && <Button asChild variant="outline"><Link href={pageUrl(page + 1)}>{rtl ? 'اگلا' : 'Next'}</Link></Button>}
      </div>
    </>
  )
}
