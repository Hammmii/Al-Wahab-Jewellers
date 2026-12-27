'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/common'
import { IconPurity } from '@/components/icons'
import { phoneE164 } from '@/lib/format'
import { siteConfig } from '@/lib/site'
import { useLang } from '@/lib/i18n/language-context'
import { readOrderReceipt } from '@/lib/stores/order-receipt'

export function CheckoutSuccess() {
  const { t } = useLang()
  const [receipt, setReceipt] = useState<ReturnType<typeof readOrderReceipt> | undefined>()
  useEffect(() => {
    setReceipt(readOrderReceipt())
  }, [])

  const enquiry = receipt
    ? t('receipt.enquiryMessage').replace('{order}', () => String(receipt.orderNumber))
    : undefined

  return (
    <div aria-live="polite" aria-busy={receipt === undefined}>
      {receipt === undefined ? (
        <div className="mx-auto min-h-48 max-w-md rounded-xl bg-card" />
      ) : (
        <EmptyState
          heading="h1"
          icon={receipt ? <IconPurity className="h-10 w-10" /> : undefined}
          title={receipt ? t('receipt.title') : t('receipt.unavailableTitle')}
          description={
            receipt ? (
              <>
                <span className="mb-3 block text-base font-medium text-primary">
                  {t('receipt.orderNumber')} <bdi>{receipt.orderNumber}</bdi>
                </span>
                {receipt.paymentMethod === 'bank_transfer' ? t('receipt.bankNote') : t('receipt.codNote')}
              </>
            ) : (
              t('receipt.unavailableDesc')
            )
          }
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link href="/collections">{t('cta.continueShopping')}</Link>
              </Button>
              <Button asChild variant="outline">
                {enquiry ? (
                  <a href={`https://wa.me/${phoneE164(siteConfig.whatsapp).replace('+', '')}?text=${encodeURIComponent(enquiry)}`}
                    target="_blank" rel="noopener noreferrer">
                    {t('receipt.ask')}
                  </a>
                ) : <Link href="/contact">{t('nav.contact')}</Link>}
              </Button>
            </div>
          }
        />
      )}
    </div>
  )
}
