import { z } from 'zod'
import { KARATS } from '@/lib/gold-rates'

// Database columns use numeric(12,2). The editor accepts whole PKR only.
const rateSchema = z.object({
  karat: z.enum(KARATS),
  ratePerTola: z.number().int().positive().max(9_999_999_999),
}).strict()

export const goldRateUpdateSchema = z.object({
  rates: z.array(rateSchema).min(1).max(KARATS.length).refine(
    (rates) => new Set(rates.map((rate) => rate.karat)).size === rates.length,
    'Each purity may only be entered once.',
  ),
}).strict()

// One tola is 11,664 mg. Round each unit directly, never from a rounded gram price.
export function goldRateForGrams(ratePerTola: number, grams: 1 | 10): number {
  const milligramsPerTola = BigInt(11664)
  const numerator = BigInt(ratePerTola) * BigInt(grams * 1000)
  return Number((numerator + milligramsPerTola / BigInt(2)) / milligramsPerTola)
}
