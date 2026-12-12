import { cache } from 'react'
import { getLangFromCookie } from '@/lib/i18n/lang-cookie'
import { translations } from '@/lib/i18n/translations'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Button } from '@/components/ui/button'
import { Container, EmptyState, Section } from '@/components/common'
import { ProductDetail } from '@/components/products/product-detail'
import { ProductJsonLd } from '@/components/seo/json-ld'
import { getProductBySlug } from '@/lib/data/products'
import { publicImageUrl } from '@/lib/storage'
import { fromPrice } from '@/lib/domain'
import { siteConfig } from '@/lib/site'
import { IconRing } from '@/components/icons'

const loadProduct = cache(getProductBySlug)

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const product = await loadProduct(slug)
  if (!product) {
    return {
      title: 'Piece unavailable',
      robots: { index: false, follow: true },
      description: siteConfig.description,
    }
  }

  const imagePath = product.images.find((i) => i.isPrimary)?.storagePath ?? product.images[0]?.storagePath
  const imageUrl = imagePath ? publicImageUrl(imagePath) : null

  return {
    title: product.name,
    alternates: { canonical: `/collections/${product.slug}` },
    description: product.description ?? siteConfig.description,
    openGraph: {
      title: product.name,
      description: product.description ?? undefined,
      url: `${siteConfig.url}/collections/${product.slug}`,
      images: imageUrl ? [{ url: imageUrl, alt: product.name }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description: product.description ?? undefined,
      images: imageUrl ? { url: imageUrl, alt: product.name } : undefined,
    },
  }
}

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ purity?: string | string[] }>
}) {
  const { slug } = await params
  const [{ purity }, product] = await Promise.all([searchParams, loadProduct(slug)])
  const initialPurity = typeof purity === 'string' ? purity.toLowerCase() : undefined

  if (!product) {
    const lang = await getLangFromCookie()
    return (
      <Section spacing="tight" container={false}>
        <Container>
          <EmptyState
            heading="h1"
            icon={<IconRing className="h-10 w-10" />}
            title={translations['product.notFound'][lang]}
            description={translations['product.notFoundDesc'][lang]}
            action={
              <Button asChild>
                <Link href="/collections">{translations['product.backToCollection'][lang]}</Link>
              </Button>
            }
          />
        </Container>
      </Section>
    )
  }

  const price = fromPrice(product)

  return (
    <Section spacing="tight" container={false}>
      <ProductJsonLd
        name={product.name}
        description={product.description}
        slug={product.slug}
        inStock={product.variants.some((v) => v.stock > 0)}
        price={price}
        imageUrls={product.images.map((i) => publicImageUrl(i.storagePath)).filter(Boolean)}
      />
      <Container>
        <ProductDetail
          key={`${product.id}:${initialPurity ?? ''}`}
          product={product}
          initialPurity={initialPurity}
        />
      </Container>
    </Section>
  )
}
