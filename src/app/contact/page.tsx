import { publicMetadata } from '@/lib/public-metadata'
import { Section } from '@/components/common'
import { ContactForm } from '@/components/contact/contact-form'
import { ContactHeading, ContactSidebar } from '@/components/contact/contact-sidebar'

export const metadata = publicMetadata(
  '/contact',
  'Contact Al-Wahab Jewellers',
  'Find phone numbers, WhatsApp and directions to Al-Wahab Jewellers at Shop 2 in Multan’s Sarafa Bazar.',
)

export default function ContactPage() {
  return (
    <Section spacing="tight">
      <ContactHeading />
      <div className="mx-auto mt-8 grid max-w-5xl items-start gap-6 md:grid-cols-[1.3fr_1fr]">
        <ContactForm />
        <ContactSidebar />
      </div>
    </Section>
  )
}
