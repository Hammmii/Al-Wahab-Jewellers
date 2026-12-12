import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSupabaseConfigured } from '@/lib/supabase/configured'
import { goldRateUpdateSchema, goldRateForGrams } from '@/lib/validations/gold-rates'
import { getAdminUser } from '@/lib/auth/admin'

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Not configured' }, { status: 503 })
  }

  const admin = await getAdminUser()
  if (!admin?.isAdmin) {
    return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
  }

  const update = goldRateUpdateSchema.safeParse(await request.json().catch(() => null))
  if (!update.success) {
    return NextResponse.json({ error: 'Invalid gold rates' }, { status: 400 })
  }

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ error: 'DB unavailable' }, { status: 503 })

  // Insert new rate rows (manual, by this admin). The current_gold_rates view
  // automatically picks the latest per karat with manual winning ties.
  const effectiveAt = new Date().toISOString()
  const rows = update.data.rates.map((r) => ({
    karat: r.karat,
    rate_per_tola: r.ratePerTola,
    rate_per_10g: goldRateForGrams(r.ratePerTola, 10),
    rate_per_gram: goldRateForGrams(r.ratePerTola, 1),
    source: 'manual' as const,
    currency: 'PKR',
    set_by: admin.id,
    effective_at: effectiveAt,
  }))

  const { error } = await supabase.from('gold_rates').insert(rows)

  if (error) {
    return NextResponse.json({ error: 'Unable to save gold rates' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
