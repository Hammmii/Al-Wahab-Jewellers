import { Suspense } from 'react'
import { getAdminUser } from '@/lib/auth/admin'
import { z } from 'zod'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSupabaseConfigured } from '@/lib/supabase/configured'
import { formatPKR, formatDate, formatGrams, phoneE164 } from '@/lib/format'
import { getLangFromCookie } from '@/lib/i18n/lang-cookie'
import { translations } from '@/lib/i18n/translations'
import { WhatsAppLink } from '@/components/admin/whatsapp-link'
import type { Database } from '@/lib/types/database.types'
import { adminOrderStatusLabel } from '@/lib/admin-order-workflow'
import { EmptyState } from '@/components/common'
import { IconLocation } from '@/components/icons'
import { OrderStatusForm } from '@/components/admin/order-status-form'

interface OrderItemRow {
  id: string
  variant_id: string | null
  name_snapshot: string
  price_snapshot: number
  quantity: number
  line_total: number
}

interface OrderRow {
  id: string
  status: string
  payment_method: string
  payment_status: string
  customer_name: string
  phone: string
  email: string | null
  address: {
    line1: string
    line2?: string
    city: string
    province: string
    postalCode?: string
  }
  subtotal: number
  total: number
  notes: string | null
  payment_proof_path: string | null
  created_at: string
  updated_at: string
}

async function getOrder(id: string): Promise<{ order: OrderRow; items: OrderItemRow[] } | null> {
  if (!isSupabaseConfigured()) return null
  const supabase = createAdminClient()
  if (!supabase) return null

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('*')
    .eq('id', id)
    .single()

  if (orderError || !order) {
    console.error('[admin:order] failed to fetch order', orderError)
    return null
  }

  const { data: items, error: itemsError } = await supabase
    .from('order_items')
    .select('id, variant_id, name_snapshot, price_snapshot, quantity, line_total')
    .eq('order_id', id)
    .order('id', { ascending: true })

  if (itemsError) {
    console.error('[admin:order] failed to fetch order items', itemsError)
  }

  return { order: order as OrderRow, items: (items ?? []) as OrderItemRow[] }
}

interface VariantDetails {
  id: string
  metal_purity: string
  size: string | null
  weight_grams: number | null
}

async function loadVariants(items: OrderItemRow[]) {
  const ids = [...new Set(items.flatMap((item) => item.variant_id ? [item.variant_id] : []))]
  const variants = new Map<string, VariantDetails>()
  if (!ids.length) return variants
  try {
    const result = await createAdminClient()
      ?.from('product_variants')
      .select('id, metal_purity, size, weight_grams')
      .in('id', ids)
    for (const variant of result?.data ?? []) variants.set(variant.id, variant)
  } catch {
    // Current catalogue details are optional. Keep the order snapshot visible.
  }
  return variants
}

async function CurrentVariant({ id, variants, rtl }: {
  id: string
  rtl: boolean
  variants: ReturnType<typeof loadVariants>
}) {
  const variant = (await variants).get(id)
  if (!variant) return <p className="text-sm text-muted-foreground">{rtl ? 'موجودہ قسم دستیاب نہیں۔' : 'Current variant unavailable'}</p>
  return (
    <p className="text-sm text-primary">
      {rtl ? 'موجودہ کیٹلاگ' : 'Current catalogue'} · {variant.metal_purity.toUpperCase()}
      {variant.size && <> · {rtl ? 'سائز' : 'Size'} {variant.size}</>}
      {variant.weight_grams != null && <> · {formatGrams(variant.weight_grams)}</>}
    </p>
  )
}

type StatusEvent = Omit<Database['public']['Tables']['order_status_events']['Row'], 'order_id'>

async function OrderActivity({ orderId, rtl }: { orderId: string; rtl: boolean }) {
  const supabase = createAdminClient()
  if (!supabase) return null

  const { data, error } = await supabase.from('order_status_events')
    .select('id, actor_id, previous_status, status, previous_payment_status, payment_status, created_at')
    .eq('order_id', orderId).order('created_at', { ascending: false }).limit(10)
  if (error) return (
    <p className="text-sm text-muted-foreground">{rtl ? 'تبدیلیوں کا ریکارڈ دستیاب نہیں۔' : 'Status history is unavailable.'}</p>
  )

  const events = (data ?? []) as StatusEvent[]
  if (events.length === 0) return (
    <p className="text-sm text-muted-foreground">{rtl ? 'ابھی کوئی تبدیلی درج نہیں ہوئی۔' : 'No status changes recorded yet.'}</p>
  )

  const actorIds = [...new Set(events.flatMap(event => event.actor_id ? [event.actor_id] : []))]
  const actors = actorIds.length
    ? await supabase.from('profiles').select('id, full_name').in('id', actorIds)
    : { data: [] }
  const staff = new Map<string, string | null>((actors.data ?? []).map(actor => [actor.id, actor.full_name]))
  const label = (status: string) => adminOrderStatusLabel(status, rtl)
  const time = new Intl.DateTimeFormat(rtl ? 'ur-PK' : 'en-PK', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Karachi',
  })

  return (
    <ol className="divide-y divide-border">
      {events.map(event => (
        <li key={event.id} className="space-y-1 py-3 text-sm first:pt-0">
          {event.previous_status !== event.status && (
            <p>{rtl ? 'آرڈر' : 'Order'} · {label(event.previous_status)} {rtl ? '←' : '→'} {label(event.status)}</p>
          )}
          {event.previous_payment_status !== event.payment_status && (
            <p>{rtl ? 'ادائیگی' : 'Payment'} · {label(event.previous_payment_status)} {rtl ? '←' : '→'} {label(event.payment_status)}</p>
          )}
          <p className="text-xs text-muted-foreground">
            <bdi>{staff.get(event.actor_id ?? '') || (rtl ? 'عملہ' : 'Shop staff')}</bdi>
            {event.actor_id && !staff.get(event.actor_id) && <> <bdi className="font-mono">{event.actor_id.slice(0, 8)}</bdi></>}
            {' · '}<time dateTime={event.created_at}>{time.format(new Date(event.created_at))}</time>
          </p>
        </li>
      ))}
    </ol>
  )
}

async function getPaymentProofUrl(path: string): Promise<string | null> {
  if (!isSupabaseConfigured()) return null
  const supabase = createAdminClient()
  if (!supabase) return null

  const { data, error } = await supabase.storage.from('payment-proofs').createSignedUrl(path, 60 * 60)
  if (error) {
    console.error('[admin:order] failed to create signed url', error)
    return null
  }
  return data.signedUrl
}

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!z.string().uuid().safeParse(id).success || !(await getAdminUser())?.isAdmin) return notFound()
  const result = await getOrder(id)
  if (!result) return notFound()

  const { order, items } = result
  const rtl = (await getLangFromCookie()) === 'ur'
  const msg = (en: string, ur: string) => rtl ? ur : en
  const variants = loadVariants(items)
  const orderNumber = String(order.id).slice(0, 8).toUpperCase()
  const signedUrl = order.payment_proof_path ? await getPaymentProofUrl(order.payment_proof_path) : null

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl text-foreground">{msg('Order', 'آرڈر')} <bdi>{orderNumber}</bdi></h1>
          <p className="mt-1 text-sm text-muted-foreground">{formatDate(order.created_at)}</p>
          <p className="mt-2 font-medium text-primary">{adminOrderStatusLabel(order.status, rtl)}</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/orders">{msg('Back to orders', 'آرڈرز پر واپس جائیں')}</Link>
        </Button>
      </div>

      <div className="mt-6 grid items-start gap-6 [overflow-wrap:anywhere] md:grid-cols-[minmax(0,1fr)_minmax(18rem,36%)]">
        <div className="surface-card rounded-xl p-4 xl:p-6">
          <h2 className="font-headline text-xl text-foreground">{msg('Items', 'اشیاء')}</h2>
          {items.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={<IconLocation className="h-8 w-8" />}
                title={msg('No items available', 'اشیاء دستیاب نہیں')}
                description={msg('Refresh to check whether the order items can be loaded.', 'آرڈر کی اشیاء دیکھنے کے لیے صفحہ تازہ کریں۔')}
              />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {items.map((item) => (
                <li key={item.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-medium">{item.name_snapshot} × {item.quantity}</p>
                    {item.variant_id ? (
                      <>
                        <p className="text-xs text-muted-foreground">{msg('Variant', 'قسم')} <bdi className="font-mono">{item.variant_id}</bdi></p>
                        <Suspense fallback={<p>{msg('Loading current variant…', 'موجودہ قسم لوڈ ہو رہی ہے…')}</p>}>
                          <CurrentVariant id={item.variant_id} variants={variants} rtl={rtl} />
                        </Suspense>
                      </>
                    ) : <p className="text-sm text-muted-foreground">{msg('No variant reference available', 'قسم کا حوالہ دستیاب نہیں')}</p>}
                  </div>
                  <span className="text-foreground">{formatPKR(item.line_total)}</span>
                </li>
              ))}
            </ul>
          )}
          <Separator className="my-4" />
          <div className="flex justify-between text-lg font-semibold">
            <span>{msg('Total', 'کل رقم')}</span>
            <span className="text-primary">{formatPKR(order.total)}</span>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-1">
          <div className="surface-card rounded-xl p-4 xl:p-6">
            <h2 className="font-headline text-xl text-foreground">{msg('Customer', 'گاہک')}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div>
                <dt className="text-muted-foreground">{msg('Name', 'نام')}</dt>
                <dd className="text-foreground">{order.customer_name}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{msg('Phone', 'فون')}</dt>
                <dd className="flex flex-wrap items-center gap-x-4 text-foreground">
                  <a className="py-2 text-primary hover:underline" dir="ltr" href={`tel:${phoneE164(order.phone)}`}>{order.phone}</a>
                  <WhatsAppLink phone={order.phone} text={`${translations['admin.waOrderText'][rtl ? 'ur' : 'en']} #${order.id.slice(0, 8).toUpperCase()}`} />
                </dd>
              </div>
              {order.email ? (
                <div>
                  <dt className="text-muted-foreground">{msg('Email', 'ای میل')}</dt>
                  <dd className="text-foreground">{order.email}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-muted-foreground">{msg('Address', 'پتہ')}</dt>
                <dd className="text-foreground">
                  {order.address.line1}
                  {order.address.line2 ? <>, {order.address.line2}</> : null}
                  <br />
                  {order.address.city}, {order.address.province}
                  {order.address.postalCode ? <> {order.address.postalCode}</> : null}
                </dd>
              </div>
            </dl>
          </div>

          <div className="surface-card rounded-xl p-4 xl:p-6">
            <h2 className="font-headline text-xl text-foreground">{msg('Payment', 'ادائیگی')}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div>
                <dt className="text-muted-foreground">{msg('Method', 'طریقہ')}</dt>
                <dd className="text-foreground">
                  {order.payment_method === 'cod' ? msg('Cash on delivery', 'ڈیلیوری پر نقد رقم') : msg('Bank transfer', 'بینک ٹرانسفر')}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{msg('Payment status', 'ادائیگی کی حالت')}</dt>
                <dd className="font-medium text-foreground">{adminOrderStatusLabel(order.payment_status, rtl)}</dd>
              </div>
              {order.payment_method === 'bank_transfer' && (
                <div>
                  <dt className="text-muted-foreground">{msg('Payment proof', 'ادائیگی کی رسید')}</dt>
                  <dd className="text-foreground">
                    {signedUrl ? (
                      <a
                        href={signedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        {msg('View payment proof', 'ادائیگی کی رسید دیکھیں')}
                      </a>
                    ) : order.payment_proof_path ? (
                      <span className="text-muted-foreground">{msg('Receipt link unavailable', 'رسید کا لنک دستیاب نہیں')}</span>
                    ) : (
                      <span className="text-muted-foreground">{msg('No proof submitted', 'رسید جمع نہیں ہوئی')}</span>
                    )}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="surface-card rounded-xl p-4 xl:p-6">
            <h2 className="font-headline text-xl text-foreground">{msg('Update status', 'حالت تبدیل کریں')}</h2>
            <div className="mt-4">
              <OrderStatusForm
                key={order.updated_at}
                orderId={order.id}
                updatedAt={order.updated_at}
                paymentMethod={order.payment_method}
                currentStatus={order.status}
                currentPaymentStatus={order.payment_status}
              />
            </div>
          </div>

          <div className="surface-card rounded-xl p-4 xl:p-6">
            <h2 className="font-headline text-xl">{msg('Recent activity', 'حالیہ تبدیلیاں')}</h2>
            <div className="mt-4">
              <Suspense fallback={<p className="text-sm text-muted-foreground">{msg('Loading activity…', 'تبدیلیاں لوڈ ہو رہی ہیں…')}</p>}>
                <OrderActivity orderId={order.id} rtl={rtl} />
              </Suspense>
            </div>
          </div>

          {order.notes ? (
            <div className="surface-card rounded-xl p-4 xl:p-6">
              <h2 className="font-headline text-xl text-foreground">{msg('Notes', 'نوٹس')}</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{order.notes}</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
