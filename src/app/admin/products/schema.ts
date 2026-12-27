import { z } from 'zod'
import { productAdminSchema, productVariantSchema } from '@/lib/validations'

// The editor supports uncategorised products and an empty collection option.
export const productFormSchema = productAdminSchema.extend({
  categoryId: productAdminSchema.shape.categoryId.or(z.literal('')),
  collectionId: z.string().uuid().or(z.literal('')),
  variants: z.array(productVariantSchema.extend({ id: z.string().uuid().optional() })).min(1),
  images: z.array(z.string().min(1)),
})
