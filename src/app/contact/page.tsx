import type { Metadata } from 'next'
import { Section } from '@/components/common'
import { ContactForm } from '@/components/contact/contact-form'
import { ContactHeading, ContactSidebar } from '@/components/contact/contact-sidebar'

export const metadata: Metadata = {
  title: 'Contact — Al-Wahab Jewellers',
  description:
    'Visit us at Sarafa Bazar, Shop 2, Multan, or send us a message.',
}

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
