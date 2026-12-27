import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { checkPrices, pricedItems } from '../check-prices'

export async function POST(request: NextRequest) {
  const result = pricedItems.safeParse(await request.json().catch(() => null))
  if (!result.success) {
    return NextResponse.json({ success: false, error: 'variant_not_found' }, { status: 400 })
  }
  const client = await createClient()
  if (!client) return NextResponse.json({ success: false }, { status: 503 })
  return (await checkPrices(client, result.data)) ?? NextResponse.json({ success: true })
}
