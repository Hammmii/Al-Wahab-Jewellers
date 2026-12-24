import { siteConfig } from '@/lib/site'
import { phoneE164 } from '@/lib/format'

/**
 * Organization structured data, rendered once in the root layout so search
 * engines rich-result the brand. Brand facts only (no invented contact details).
 */
const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function OrganizationJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'JewelryStore',
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    image: `${siteConfig.url}${siteConfig.shareImage}`,
    // Shop phone and hours from site config (owner-confirmed). No coordinates yet.
    telephone: phoneE164(siteConfig.phone),
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ALL_DAYS.filter((d) => !(siteConfig.shopHours.closedDays as readonly string[]).includes(d)),
        opens: siteConfig.shopHours.opens,
        closes: siteConfig.shopHours.closes,
      },
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.city,
      addressCountry: siteConfig.address.country,
    },
  }
  return (
    <script
      type="application/ld+json"
      // Schema is built from static, trusted config — safe to inline.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

/** Product structured data for product detail pages. */
export function ProductJsonLd({
  name,
  description,
  slug,
  price,
  inStock,
  imageUrls,
}: {
  name: string
  description?: string | null
  slug: string
  inStock: boolean
  price?: number | null
  imageUrls: string[]
}) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description: description ?? undefined,
    url: `${siteConfig.url}/collections/${slug}`,
    image: imageUrls.length ? imageUrls : undefined,
    offers: price != null
      ? {
          '@type': 'Offer',
          priceCurrency: 'PKR',
          url: `${siteConfig.url}/collections/${slug}`,
          price,
          availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        }
      : undefined,
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
