import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { orderItemSchema } from '@/lib/validations'

export const pricedItems = z.array(orderItemSchema.extend({
  expectedPrice: z.number().finite().nonnegative(),
})).min(1).refine(items => new Set(items.map(item => item.variantId)).size === items.length)

// Return a response to stop checkout, or null to proceed. The order RPC
// independently calculates the final total using the locked database rows.
export async function checkPrices(
  client: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  items: z.infer<typeof pricedItems>,
) {
  const [{ data, error }, products] = await Promise.all([
    client.from('product_variants').select('id, product_id, price, stock').in('id', items.map((item) => item.variantId)),
    client.from('products').select('id').eq('is_active', true).in('id', items.map((item) => item.productId)),
  ])

  if (error || !data || products.error || !products.data) {
    return NextResponse.json({ success: false, error: 'price_check_failed' }, { status: 503 })
  }

  const active = new Set(products.data.map((product) => product.id))
  const byId = new Map(data.map((v) => [v.id, v]))
  const changes: { variantId: string; price: number }[] = []
  for (const item of items) {
    const variant = byId.get(item.variantId)
    if (!variant || !active.has(item.productId) || variant.product_id !== item.productId) {
      return NextResponse.json({ success: false, error: 'variant_not_found' }, { status: 409 })
    }
    if (variant.stock < item.quantity) {
      return NextResponse.json({ success: false, error: 'insufficient_stock' }, { status: 409 })
    }
    const price = Number(variant.price)
    if (price !== item.expectedPrice) changes.push({ variantId: item.variantId, price })
  }
  return changes.length
    ? NextResponse.json({ success: false, error: 'price_changed', changes }, { status: 409 })
    : null
}
