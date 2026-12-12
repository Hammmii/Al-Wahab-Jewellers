import type { MetadataRoute } from 'next'
import { siteConfig } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/admin/login'],
      disallow: ['/admin', '/api/'],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  }
}
