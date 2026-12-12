'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/common'
import { IconPurity } from '@/components/icons'
import { useLang } from '@/lib/i18n/language-context'

export function CheckoutSuccess() {
  const { t, rtl } = useLang()
  const [orderNumber, setOrderNumber] = useState<string | null>(null)

  useEffect(() => {
    try {
      const number = sessionStorage.getItem('alwahab-order-number')
      if (number && /^[A-F0-9]{8}$/.test(number)) setOrderNumber(number)
    } catch {
      // Storage can be unavailable in private browsing.
    }
  }, [])

  return (
    <EmptyState
      icon={<IconPurity className="h-10 w-10" />}
      title={t('success.thanks')}
      description={
        <>
          {orderNumber && (
            <span className="mb-3 block text-base font-medium text-primary">
              {rtl ? 'آرڈر نمبر' : 'Order number'} <bdi>{orderNumber}</bdi>
            </span>
          )}
          {t('success.thanksDesc')}
        </>
      }
      action={
        <Button asChild>
          <Link href="/collections">{t('cta.continueShopping')}</Link>
        </Button>
      }
    />
  )
}
