import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/supabase/configured'
import { checkPrices, pricedItems } from './check-prices'
import { orderSchema } from '@/lib/validations'
import { sendEmail } from '@/lib/email/send'
import { OrderConfirmationEmail } from '@/lib/email/templates/order-confirmation'
import type { OrderConfirmationItem } from '@/lib/email/templates/order-confirmation'
import type { Json } from '@/lib/types/database.types'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const result = orderSchema.extend({ items: pricedItems }).safeParse(body)

  if (!result.success) {
    return NextResponse.json({ success: false, errors: result.error.format() }, { status: 400 })
  }

  const data = result.data
  if (data.paymentMethod === 'bank_transfer' && !data.paymentProofPath?.trim()) {
    return NextResponse.json({ success: false, error: 'payment_proof_required' }, { status: 400 })
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: 'service_unavailable', message: 'Order service is unavailable.' },
      { status: 503 },
    )
  }

  const serverClient = await createClient()
  const adminClient = createAdminClient()
  if (!serverClient || !adminClient) {
    return NextResponse.json(
      { success: false, error: 'service_unavailable', message: 'Order service is unavailable.' },
      { status: 503 },
    )
  }

  // Resolve the current user so guest checkout continues to work (null = guest).
  const {
    data: { user },
  } = await serverClient.auth.getUser()
  const customerId = user?.id ?? null

  if (data.paymentMethod === 'bank_transfer') {
    const [owner, folder, file, ...rest] = data.paymentProofPath!.split('/')
    if (owner !== (customerId ?? 'anonymous') || !/^[a-f0-9-]{36}$/i.test(folder ?? '') ||
        !file || !/^[a-z0-9_.-]+$/i.test(file) || rest.length) {
      return NextResponse.json({ success: false, error: 'invalid_payment_proof' }, { status: 400 })
    }
    const proof = await adminClient.storage.from('payment-proofs').list(`${owner}/${folder}`, { search: file })
    if (proof.error || !proof.data?.some(entry => entry.name === file)) {
      return NextResponse.json({ success: false, error: 'invalid_payment_proof' }, { status: 400 })
    }
  }

  const priceError = await checkPrices(serverClient, data.items)
  if (priceError) return priceError

  // The Postgres function expects snake_case keys inside the items JSONB.
  const rpcItems = data.items.map((item) => ({
    product_id: item.productId,
    variant_id: item.variantId,
    quantity: item.quantity,
    expected_price: item.expectedPrice,
  })) as unknown as Json

  const { data: orderId, error: rpcError } = await adminClient.rpc('create_order', {
    p_payment_method: data.paymentMethod,
    p_customer_name: data.customerName,
    p_phone: data.phone,
    p_address: data.address as Json,
    p_items: rpcItems,
    p_customer_id: customerId,
    p_email: data.email || null,
    p_notes: data.notes ?? null,
    p_payment_proof_path: data.paymentMethod === 'bank_transfer' ? data.paymentProofPath ?? null : null,
    p_payment_status: 'unpaid',
  })

  if (rpcError) {
    const msg = rpcError.message ?? ''
    if (msg === 'price_changed') {
      const refreshed = await checkPrices(serverClient, data.items)
      if (refreshed) return refreshed
      return NextResponse.json({ success: false, error: 'price_check_failed' }, { status: 409 })
    }
    if (msg.includes('variant_not_found')) {
      return NextResponse.json(
        {
          success: false,
          error: 'variant_not_found',
          message: 'One or more selected items are no longer available. Please refresh your cart.',
        },
        { status: 400 },
      )
    }
    if (msg.includes('insufficient_stock')) {
      const productName = msg.split('|')[1]?.trim() ?? 'an item'
      return NextResponse.json(
        {
          success: false,
          error: 'insufficient_stock',
          message: `Not enough stock for ${productName}. Please reduce the quantity and try again.`,
        },
        { status: 400 },
      )
    }

    console.error('[orders] create_order failed', rpcError)
    return NextResponse.json(
      { success: false, error: 'order_failed', message: 'Unable to place order. Please try again.' },
      { status: 500 },
    )
  }

  const orderNumber = String(orderId).slice(0, 8).toUpperCase()

  // The order is already committed. Notification failures must not prompt a second purchase.
  const confirmed = NextResponse.json({ success: true, orderNumber }, { status: 201 })
  if (!process.env.RESEND_API_KEY) return confirmed
  try {
    const [order, lines] = await Promise.all([
      adminClient.from('orders').select('total').eq('id', orderId).single(),
      adminClient.from('order_items').select('name_snapshot, quantity, line_total').eq('order_id', orderId),
    ])
    if (order.error || lines.error || order.data?.total == null || lines.data?.length !== data.items.length) {
      console.error('[orders] incomplete confirmation details')
      return confirmed
    }
    const items: OrderConfirmationItem[] = lines.data.map(item => ({
      name: item.name_snapshot, quantity: item.quantity, lineTotal: Number(item.line_total),
    }))
    const react = OrderConfirmationEmail({
      customerName: data.customerName, orderNumber, items,
      total: Number(order.data.total), paymentMethod: data.paymentMethod,
    })
    const messages = []
    if (data.email) messages.push(sendEmail({ to: data.email, subject: `Order confirmed — ${orderNumber}`, react }))
    if (process.env.NOTIFY_EMAIL) messages.push(sendEmail({
      to: process.env.NOTIFY_EMAIL, subject: `New order ${orderNumber}`, react,
    }))
    await Promise.all(messages)
  } catch {
    console.error('[orders] confirmation delivery failed')
  }
  return confirmed
}
