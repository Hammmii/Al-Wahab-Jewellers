import { getCatalogue } from '@/lib/data/products'
import { fromPrice, primaryImage } from '@/lib/domain'
import { publicImageUrl } from '@/lib/storage'
import { SavedPieces } from './saved-pieces'

export default async function WishlistPage() {
  const products = await getCatalogue()
  const catalogue = products?.map((product) => {
    const image = primaryImage(product)
    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      image: image ? publicImageUrl(image.storagePath) : null,
      price: fromPrice(product),
      multiple: product.variants.length > 1,
    }
  })

  return <SavedPieces catalogue={catalogue ?? []} unavailable={products === null} />
}
