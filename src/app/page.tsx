import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Section } from '@/components/common'
import { Hero } from '@/components/home/hero'
import { HeroActions } from '@/components/home/hero-actions'
import { FeaturedProducts } from '@/components/home/featured-products'
import { HeritageSection } from '@/components/home/heritage-content'
import { VisitSection } from '@/components/home/visit-section'
import { Showcase } from '@/components/home/showcase'

export const metadata: Metadata = { alternates: { canonical: '/' } }

export default function Home() {
  return (
    <>
      <Hero />
      <HeroActions />
      <Suspense fallback={null}>
        <FeaturedProducts />
      </Suspense>
      <Section><HeritageSection /></Section>
      <Showcase />
      <VisitSection />
    </>
  )
}
