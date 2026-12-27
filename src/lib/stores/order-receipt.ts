import { z } from 'zod'

const storageKey = 'alwahab-order-receipt'
const receiptSchema = z.object({
  orderNumber: z.string().regex(/^[A-F0-9]{8}$/),
  paymentMethod: z.enum(['cod', 'bank_transfer']),
})

type Receipt = z.infer<typeof receiptSchema>
let currentReceipt: Receipt | null = null

export function rememberOrderReceipt(receipt: Receipt) {
  currentReceipt = receipt
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(receipt))
  } catch {
    // Client navigation can still use the in-memory receipt.
  }
}

export function readOrderReceipt(): Receipt | null {
  if (currentReceipt) return currentReceipt
  try {
    const saved = sessionStorage.getItem(storageKey)
    const result = receiptSchema.safeParse(saved ? JSON.parse(saved) : null)
    return result.success ? result.data : null
  } catch {
    return null
  }
}

export function clearOrderReceipt() {
  currentReceipt = null
  try {
    sessionStorage.removeItem(storageKey)
  } catch {
    // The in-memory receipt has already been cleared.
  }
}
