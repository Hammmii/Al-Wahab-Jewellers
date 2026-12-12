'use client'

import { MapPin, MessageCircle, Phone } from 'lucide-react'
import { useLang } from '@/lib/i18n/language-context'
import { siteConfig } from '@/lib/site'
import { phoneE164, formatPhoneDisplay } from '@/lib/format'

export function ContactHeading() {
  const { t, rtl } = useLang()
  return (
    <div className="text-center">
      <h1 className="font-headline text-4xl text-foreground md:text-5xl">{t('contact.title')}</h1>
      <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">{t('contact.subtitle')}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3 md:hidden">
        <a href={`tel:${phoneE164(siteConfig.phone)}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-primary">
          <Phone aria-hidden className="size-4" />{rtl ? 'فون' : 'Call'}
        </a>
        <a href="#showroom" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-primary">
          <MapPin aria-hidden className="size-4" />{t('contact.showroom')}
        </a>
      </div>
    </div>
  )
}

export function ContactSidebar() {
  const { t, rtl } = useLang()
  return (
    <div id="showroom" className="scroll-mt-20 space-y-4">
      <div className="surface-card flex items-start gap-4 rounded-xl p-4 lg:p-6">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/5 text-primary text-xl">
          <MapPin aria-hidden className="size-5" />
        </span>
        <div>
          <h2 className="font-headline text-lg text-foreground">{t('contact.showroom')}</h2>
          <p className="text-sm text-muted-foreground">
            {t('trust.location')}
          </p>
          <a className="inline-flex min-h-11 items-center text-sm text-primary hover:underline" target="_blank" rel="noopener noreferrer"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([siteConfig.address.street, siteConfig.address.city, siteConfig.address.country].join(', '))}`}>
            {rtl ? 'گوگل میپس میں دیکھیں' : 'View on Google Maps'} ↗
          </a>
        </div>
      </div>

      <div className="surface-card rounded-xl p-4 lg:p-6 text-sm text-muted-foreground">
        <h2 className="font-headline text-lg text-foreground">{t('contact.reachUs')}</h2>
        <ul className="mt-3 space-y-3">
          {siteConfig.contacts.map((contact) => (
            <li key={contact.phone} className="flex flex-wrap items-center justify-between gap-x-3">
              <span className="text-foreground">{contact.name}</span>
              <a
                href={`tel:${phoneE164(contact.phone)}`}
                dir="ltr"
                className="inline-flex min-h-11 items-center font-medium text-primary hover:underline"
              >
                {formatPhoneDisplay(contact.phone)}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          <a
            href={`https://wa.me/${phoneE164(siteConfig.whatsapp).replace('+', '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-primary/40 text-primary hover:bg-primary/10"
          >
            <MessageCircle aria-hidden className="size-4" />
            {rtl ? 'واٹس ایپ پر رابطہ کریں' : 'Message us on WhatsApp'}
          </a>
        </p>
      </div>

      <div className="surface-card rounded-xl p-4 lg:p-6 text-sm text-muted-foreground">
        <h2 className="font-headline text-lg text-foreground">{t('contact.hours')}</h2>
        <p className="mt-2">{rtl ? 'آنے سے پہلے فون پر اوقات کی تصدیق کریں۔' : 'Please call to confirm opening hours before visiting.'}</p>
      </div>
    </div>
  )
}
