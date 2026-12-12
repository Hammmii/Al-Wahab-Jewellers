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
  const { t, rtl } = useLang()
  const [receipt, setReceipt] = useState<ReturnType<typeof readOrderReceipt> | undefined>()
  useEffect(() => {
    setReceipt(readOrderReceipt())
  }, [])

  const enquiry = receipt
    ? (rtl ? `میرا آرڈر نمبر ${receipt.orderNumber} ہے۔ براہ کرم اس کی موجودہ حالت بتا دیں۔` : `Could you confirm the status of order ${receipt.orderNumber}?`)
    : undefined

  return (
    <div aria-live="polite" aria-busy={receipt === undefined}>
      {receipt === undefined ? (
        <div className="mx-auto min-h-48 max-w-md rounded-xl bg-card" />
      ) : (
        <EmptyState
          heading="h1"
          icon={receipt ? <IconPurity className="h-10 w-10" /> : undefined}
          title={
            receipt
              ? rtl
                ? 'آپ کے آخری آرڈر کی رسید'
                : 'Your last order receipt'
              : rtl
                ? 'آرڈر کی رسید دستیاب نہیں'
                : 'Order receipt unavailable'
          }
          description={
            receipt ? (
              <>
                <span className="mb-3 block text-base font-medium text-primary">
                  {rtl ? 'آرڈر نمبر' : 'Order number'} <bdi>{receipt.orderNumber}</bdi>
                </span>
                {receipt.paymentMethod === 'bank_transfer'
                  ? rtl
                    ? 'ہم آپ کی ادائیگی کی رسید دیکھ کر آرڈر کی تصدیق کریں گے۔'
                    : 'The shop will review your payment proof and contact you to confirm.'
                  : rtl
                    ? 'دکان آرڈر کی تصدیق کے لیے رابطہ کرے گی۔ رقم ڈیلیوری پر ادا کریں۔'
                    : 'The shop will contact you to confirm. Pay when your order arrives.'}
              </>
            ) : rtl ? (
              'اگر آپ نے پہلے آرڈر دیا تھا تو تصدیق کے لیے دکان سے رابطہ کریں۔'
            ) : (
              'If you already placed an order, contact the shop to confirm its status.'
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
                    {rtl ? 'واٹس ایپ پر آرڈر پوچھیں' : 'Ask about this order'}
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
