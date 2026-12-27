import { publicMetadata } from '@/lib/public-metadata'
import { submissionsStored } from '@/lib/submissions'
import { Section } from '@/components/common'
import { PreviewComposer } from '@/components/try-on/preview-composer'
import {
  TryOnHero,
  TryOnTrust,
  TryOnHonest,
  TryOnRealCta,
} from '@/components/try-on/try-on-copy'

export const metadata = publicMetadata(
  '/virtual-try-on',
  'Jewellery Preview Studio',
  'Preview the placement of a ring, bracelet, necklace or earrings on your own device and contact the shop for a quote.',
)

export default function VirtualTryOnPage() {
  return (
    <>
      <TryOnHero />

      <Section spacing="tight">
        <PreviewComposer formEnabled={submissionsStored() || Boolean(process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL)} />
      </Section>

      <TryOnTrust />
      <TryOnHonest />
      <TryOnRealCta />
    </>
  )
}
