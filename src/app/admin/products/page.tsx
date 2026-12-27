import { adminGetProductRows } from '@/lib/data/admin-products'
import { ProductsHeading, ProductsEmpty } from '@/components/admin/admin-copy'
import { ProductList } from '@/components/admin/product-list'

export default async function AdminProductsPage() {
  const rows = await adminGetProductRows()
  return (
    <div>
      <ProductsHeading count={rows.length} />
      {rows.length ? <ProductList rows={rows} /> : <ProductsEmpty />}
    </div>
  )
}
