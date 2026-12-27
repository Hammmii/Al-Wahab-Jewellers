import { notFound } from 'next/navigation'
import { ProductForm, type ProductFormValues } from '@/components/admin/product-form'
import { updateProductAction } from '../actions'
import { adminGetProduct } from '@/lib/data/admin-products'
import { getCategories, getCollections } from '@/lib/data/categories'

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [product, categories, collections] = await Promise.all([
    adminGetProduct(id),
    getCategories(),
    getCollections(),
  ])
  if (!product) return notFound()

  const initial: Partial<ProductFormValues> = {
    name: product.name,
    slug: product.slug,
    description: product.description ?? '',
    metalType: product.metalType ?? '',
    categoryId: product.categoryId ?? '',
    collectionId: product.collectionId ?? '',
    isFeatured: product.isFeatured,
    isActive: product.isActive,
    variants: product.variants.map((v) => ({
      id: v.id,
      metalPurity: v.metalPurity,
      weightGrams: v.weightGrams ?? undefined,
      size: v.size ?? undefined,
      price: v.price,
      stock: v.stock,
    })),
    images: product.images.map((i) => i.storagePath),
  }

  return (
    <ProductForm
      initial={initial}
      action={updateProductAction.bind(null, id, product.variants, product.images)}
      categories={categories}
      collections={collections}
    />
  )
}
