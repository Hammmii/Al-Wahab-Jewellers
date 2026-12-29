'use client'

import { useLang } from '@/lib/i18n/language-context'
import { phoneE164 } from '@/lib/format'
import { siteConfig } from '@/lib/site'
import { Button } from '@/components/ui/button'
import { IconWhatsApp, IconPhone } from '@/components/icons'

export function ShopContact({ enquiry }: { enquiry?: string }) {
  const { rtl } = useLang()
  const number = phoneE164(siteConfig.whatsapp).replace('+', '')
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button asChild>
        <a href={`https://wa.me/${number}${enquiry ? '?text=' + encodeURIComponent(enquiry) : ''}`} target="_blank" rel="noopener noreferrer">
          <IconWhatsApp />{rtl ? 'واٹس ایپ' : 'WhatsApp'}
        </a>
      </Button>
      <Button asChild variant="outline">
        <a href={`tel:${phoneE164(siteConfig.phone)}`}><IconPhone />{rtl ? 'فون کریں' : 'Call the shop'}</a>
      </Button>
    </div>
  )
}
