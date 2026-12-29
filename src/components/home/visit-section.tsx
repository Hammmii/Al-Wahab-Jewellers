'use client'

import { useLang } from '@/lib/i18n/language-context'
import { phoneE164 } from '@/lib/format'
import { siteConfig } from '@/lib/site'
import { Section } from '@/components/common'
import { Button } from '@/components/ui/button'
import { IconArrowUpRight, IconLocation, IconWhatsApp } from '@/components/icons'

export function VisitSection() {
  const { t, rtl } = useLang()
  const address = [siteConfig.address.street, siteConfig.address.city, siteConfig.address.country].join(', ')
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
  const message = `https://wa.me/${phoneE164(siteConfig.whatsapp).replace('+', '')}`

  return (
    <Section className="bg-card/45" spacing="tight">
      <div className="grid items-center gap-6 md:grid-cols-[1fr_auto] md:gap-12">
        <div className="max-w-xl">
          <h2 className="font-headline text-3xl leading-tight md:text-4xl">
            {rtl ? 'ملتان میں ہماری دکان پر آئیں' : 'Visit our shop in Multan'}
          </h2>
          <p className="mt-3 flex items-center gap-2 text-primary">
            <IconLocation className="size-4 shrink-0" aria-hidden="true" /> {t('trust.location')}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
            {rtl
              ? 'زیور قریب سے دیکھیں، سائز معلوم کریں، یا اپنی پسند کے ڈیزائن پر بات کریں۔ دکان روزانہ صبح ۱۰ بجے سے رات ۸ بجے تک کھلی ہے، جمعہ کو بند۔'
              : 'See the jewellery up close, check your size or talk through a design. Open daily 10 am to 8 pm, closed Friday.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <a href={directions} target="_blank" rel="noopener noreferrer">
              {rtl ? 'راستہ دیکھیں' : 'Get directions'} <IconArrowUpRight className="rtl:-scale-x-100" aria-hidden="true" />
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={message} target="_blank" rel="noopener noreferrer">
              <IconWhatsApp aria-hidden="true" /> {rtl ? 'واٹس ایپ' : 'WhatsApp'}
            </a>
          </Button>
        </div>
      </div>
    </Section>
  )
}
