import { ProductForm } from '@/components/admin/product-form'
import { createProductAction } from '../actions'
import { getCategories, getCollections } from '@/lib/data/categories'

export default async function NewProductPage() {
  const [categories, collections] = await Promise.all([getCategories(), getCollections()])

  return (
    <ProductForm action={createProductAction} categories={categories} collections={collections} />
  )
}
