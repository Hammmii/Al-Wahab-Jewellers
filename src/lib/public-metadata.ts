import type { Metadata } from 'next'
import { siteConfig } from '@/lib/site'

export function publicMetadata(path: string, title: string, description: string): Metadata {
  const images = [{ url: siteConfig.shareImage, alt: 'Gold jewellery from Al-Wahab Jewellers' }]
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', locale: siteConfig.locale, siteName: siteConfig.name, url: path, title, description, images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}
