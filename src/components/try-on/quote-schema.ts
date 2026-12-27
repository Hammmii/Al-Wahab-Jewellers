import { z } from 'zod'
import { contactSchema } from '@/lib/validations'

export const quoteSchema = contactSchema.pick({ name: true, phone: true }).extend({
  email: contactSchema.shape.email.optional(),
  ringId: z.enum(['Ring preview', 'Necklace preview', 'Bracelet preview', 'Earrings preview']),
})
