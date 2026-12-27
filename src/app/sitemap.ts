import type { MetadataRoute } from 'next'
import { siteConfig } from '@/lib/site'
import { getActiveProductSlugs } from '@/lib/data/products'
import { getCategories } from '@/lib/data/categories'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url

  const staticRoutes = ['', '/collections', '/custom-design', '/virtual-try-on', '/about', '/contact']
  const [categories, slugs] = await Promise.all([getCategories(), getActiveProductSlugs()])
  return [
    ...staticRoutes.map(path => ({ url: `${base}${path || '/'}` })),
    ...categories.map(category => ({ url: `${base}/collections?category=${encodeURIComponent(category.slug)}` })),
    ...slugs.map(slug => ({ url: `${base}/collections/${encodeURIComponent(slug)}` })),
  ]
}
