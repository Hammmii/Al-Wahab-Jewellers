import { publicMetadata } from '@/lib/public-metadata'
import { Section } from '@/components/common'
import { BriefWizard } from '@/components/custom-design/brief-wizard'
import { CustomBriefHeading } from '@/components/custom-design/custom-copy'
import { CustomHero, CustomProcess, CustomPricing, CustomFaq } from '@/components/custom-design/custom-copy'

export const metadata = publicMetadata(
  '/custom-design',
  'Custom Gold Jewellery',
  'Share a design brief with our Multan goldsmiths for a ring, necklace or other piece made to order.',
)

export default function CustomDesignPage() {
  return (
    <>
      <CustomHero />

      <Section id="brief" spacing="tight">
        <CustomBriefHeading />
        <div className="mt-8">
          <BriefWizard />
        </div>
      </Section>

      <CustomPricing />
      <CustomProcess />
      <CustomFaq />
    </>
  )
}
