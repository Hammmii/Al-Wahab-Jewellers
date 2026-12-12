import { getFeaturedProducts } from '@/lib/data/products'
import { Section } from '@/components/common'
import { ProductCard } from '@/components/products/ProductCard'
import { FeaturedHeading } from './featured-copy'

export async function FeaturedProducts() {
  const products = await getFeaturedProducts(8)
  if (!products.length) return null

  return (
    <Section className="border-b border-border">
      <FeaturedHeading />
      <div className={`mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 ${products.length > 3 ? 'lg:grid-cols-4' : 'mx-auto max-w-5xl'}`}>
        {products.map(product => <ProductCard key={product.id} product={product} />)}
      </div>
    </Section>
  )
}
