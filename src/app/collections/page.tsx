import { Section } from '@/components/common'
import { ProductGrid } from '@/components/collections/product-grid'
import { getCatalogue, getProductsByCategory, searchProducts } from '@/lib/data/products'
import { getCategories } from '@/lib/data/categories'
import type { Category } from '@/lib/domain'
import { CatalogueUnavailable, CollectionsHeading, CollectionsEmpty, CategoryTabs, SearchResultsHeading } from '@/components/collections/collections-copy'

const CATS_FALLBACK: Category[] = [
  { id: 'rings', name: 'Rings', slug: 'rings', description: null, position: 0 },
  { id: 'necklaces', name: 'Necklaces', slug: 'necklaces', description: null, position: 1 },
  { id: 'bracelets', name: 'Bracelets', slug: 'bracelets', description: null, position: 2 },
  { id: 'earrings', name: 'Earrings', slug: 'earrings', description: null, position: 3 },
]

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams?: Promise<{ category?: string; search?: string }>
}) {
  const params = await searchParams
  const activeCategory = typeof params?.category === 'string' ? params.category.toLowerCase() : 'all'
  const searchQuery = typeof params?.search === 'string' ? params.search.trim().slice(0, 150) : ''

  const [categories, products] = await Promise.all([
    getCategories().then((c) => (c.length ? c : CATS_FALLBACK)),
    searchQuery
      ? searchProducts(searchQuery)
      : activeCategory === 'all'
        ? getCatalogue()
        : getProductsByCategory(activeCategory),
  ])

  return (
    <>
      <Section spacing="tight" className="pb-0 md:pb-0">
        <CollectionsHeading />
        {searchQuery && products ? <SearchResultsHeading query={searchQuery} count={products.length} /> : null}
        {!searchQuery ? <CategoryTabs categories={categories} active={activeCategory} /> : null}
      </Section>

      <Section spacing="default" className="pt-6 md:pt-8">
        {products == null ? <CatalogueUnavailable /> : products.length === 0 ? (
          <CollectionsEmpty searchQuery={searchQuery} />
        ) : (
          <ProductGrid key={activeCategory + ':' + searchQuery} products={products} />
        )}
      </Section>
    </>
  )
}
