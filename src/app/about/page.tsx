import { publicMetadata } from '@/lib/public-metadata'
import { AboutHero, AboutStory, AboutValues } from '@/components/about/about-content'

export const metadata = publicMetadata(
  '/about',
  'About the shop',
  'Meet the family behind Al-Wahab Jewellers and visit our shop in Multan’s Sarafa Bazar.',
)

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutStory />
      <AboutValues />
    </>
  )
}
