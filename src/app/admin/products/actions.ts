'use server'

import type { ProductVariant, ProductImage } from '@/lib/domain'
import { productFormSchema } from './schema'
import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'
import { getAdminUser } from '@/lib/auth/admin'
import type { ProductFormValues } from '@/components/admin/product-form'

async function requireAdmin() {
  const user = await getAdminUser()
  if (!user?.isAdmin) throw new Error('Not authorized')
  return createAdminClient()
}

export async function createProductAction(values: ProductFormValues): Promise<{ error?: string }> {
  const parsed = productFormSchema.safeParse(values)
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  let supabase
  try {
    supabase = await requireAdmin()
  } catch {
    return { error: 'Not authorized.' }
  }
  if (!supabase) return { error: 'Database not configured.' }

  const { data: product, error } = await supabase
    .from('products')
    .insert({
      name: values.name,
      slug: values.slug,
      description: values.description || null,
      metal_type: values.metalType || null,
      category_id: values.categoryId || null,
      collection_id: values.collectionId || null,
      is_featured: values.isFeatured,
      is_active: values.isActive,
    })
    .select('id')
    .single()

  if (error || !product) return { error: error?.message ?? 'Failed to create product.' }

  const productId = (product as { id: string }).id
  const { error: variantError } = await supabase.from('product_variants').insert(
    values.variants.map((v) => ({
      product_id: productId,
      metal_purity: v.metalPurity,
      weight_grams: v.weightGrams ?? null,
      size: v.size ?? null,
      price: v.price,
      stock: v.stock,
    })),
  )
  if (variantError) return { error: variantError.message }

  // Insert product images
  if (values.images.length > 0) {
    const { error: imageError } = await supabase.from('product_images').insert(
      values.images.map((path, i) => ({
        product_id: productId,
        storage_path: path,
        alt_text: values.name,
        position: i,
        is_primary: i === 0,
      })),
    )
    if (imageError) return { error: imageError.message }
  }

  revalidatePath('/admin/products')
  revalidatePath('/collections')
  return {}
}

export async function updateProductAction(
  id: string,
  original: ProductVariant[],
  originalImages: ProductImage[],
  values: ProductFormValues,
): Promise<{ error?: string }> {
  const parsed = productFormSchema.safeParse(values)
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  let supabase
  try {
    supabase = await requireAdmin()
  } catch {
    return { error: 'Not authorized.' }
  }
  if (!supabase) return { error: 'Database not configured.' }

  const before = new Map(original.map((v) => [v.id, v]))
  const seen = new Set<string>()
  const retained = new Set<string>()
  for (const variant of parsed.data.variants) {
    if (!variant.id) continue
    if (!before.has(variant.id) || seen.has(variant.id)) {
      return { error: 'Invalid variant selection. Reload the product and try again.' }
    }
    seen.add(variant.id)
    const prior = before.get(variant.id)!
    // Changing what a customer selected requires a new cart identity.
    if (prior.metalPurity === variant.metalPurity &&
        (prior.size || null) === (variant.size || null) &&
        prior.weightGrams === (variant.weightGrams ?? null)) {
      retained.add(variant.id)
    }
  }

  const { error } = await supabase
    .from('products')
    .update({
      name: values.name,
      slug: values.slug,
      description: values.description || null,
      metal_type: values.metalType || null,
      category_id: values.categoryId || null,
      collection_id: values.collectionId || null,
      is_featured: values.isFeatured,
      is_active: values.isActive,
    })
    .eq('id', id)

  if (error) return { error: error.message }

  // A price edit must keep the IDs referenced by existing carts and orders.
  // Leave stock untouched unless explicitly edited, as checkout can reduce it.
  for (const v of parsed.data.variants) {
    const attributes = {
      metal_purity: v.metalPurity,
      weight_grams: v.weightGrams ?? null,
      size: v.size ?? null,
      price: v.price,
    }
    if (!v.id || !retained.has(v.id)) {
      const { error } = await supabase.from('product_variants')
        .insert({ ...attributes, product_id: id, stock: v.stock })
      if (error) return { error: error.message }
      continue
    }

    const prior = before.get(v.id)!
    const stockChanged = prior.stock !== v.stock
    let query = supabase.from('product_variants')
      .update(stockChanged ? { ...attributes, stock: v.stock } : attributes)
      .eq('product_id', id).eq('id', v.id).eq('price', prior.price)
    if (stockChanged) query = query.eq('stock', prior.stock)
    const { data, error } = await query.select('id').maybeSingle()
    if (error) return { error: error.message }
    if (!data) return { error: 'A variant changed during editing. Reload and check prices and stock.' }
  }

  const removed = original.filter((v) => !retained.has(v.id)).map((v) => v.id)
  if (removed.length) {
    const { error } = await supabase.from('product_variants').delete().eq('product_id', id).in('id', removed)
    if (error) return { error: error.message }
  }

  // Keep existing photos until replacement rows have been written successfully.
  const changed = originalImages.length !== values.images.length ||
    originalImages.some((image, index) => image.storagePath !== values.images[index])
  if (changed) {
    if (values.images.length) {
      const { error } = await supabase.from('product_images').insert(
        values.images.map((path, i) => ({
          product_id: id, storage_path: path, alt_text: values.name,
          position: i, is_primary: i === 0,
        })),
      )
      if (error) return { error: error.message }
    }
    if (originalImages.length) {
      const { error } = await supabase.from('product_images').delete()
        .eq('product_id', id).in('id', originalImages.map(image => image.id))
      if (error) return { error: error.message }
    }
  }

  revalidatePath('/admin/products')
  revalidatePath(`/collections/${values.slug}`)
  revalidatePath('/collections')
  return {}
}

export async function deleteProductAction(id: string, slug: string): Promise<{ error?: string }> {
  let supabase
  try {
    supabase = await requireAdmin()
  } catch {
    return { error: 'Not authorized.' }
  }
  if (!supabase) return { error: 'Database not configured.' }

  // Images and variants are deleted via ON DELETE CASCADE.
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/admin/products')
  revalidatePath(`/collections/${slug}`)
  revalidatePath('/collections')
  return {}
}
