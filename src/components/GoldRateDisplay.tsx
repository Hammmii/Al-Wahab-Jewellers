'use client'

import { RefreshCw, ChevronDown } from 'lucide-react'
import { GoldRateProvider, useGoldRates } from '@/context/GoldRateContext'
import { KARATS, rateFor, type GoldRate } from '@/lib/gold-rates'
import { formatPKR } from '@/lib/format'
import { useLang } from '@/lib/i18n/language-context'
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const pakistanTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Karachi',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
})

type Props = {
  variant?: 'default' | 'compact' | 'hero'
  className?: string
}

export default function GoldRateDisplay(props: Props) {
  return (
    <GoldRateProvider>
      <GoldRates {...props} />
    </GoldRateProvider>
  )
}

function sourceLabel(source: GoldRate['source'], rtl: boolean) {
  return source === 'manual'
    ? (rtl ? 'دکان کا شائع کردہ ریٹ' : 'Published by the shop')
    : (rtl ? 'خودکار فیڈ' : 'Automatic feed')
}

function GoldRates({ variant = 'default', className }: Props) {
  const { rates, isLoading, refresh } = useGoldRates()
  const { t, rtl } = useLang()
  const published = KARATS.map((k) => rateFor(rates, k)).filter(
    (rate): rate is GoldRate => !!rate && rate.ratePerTola > 0,
  )
  const hero = variant === 'hero'
  const refreshLabel = rtl ? 'ریٹ دوبارہ دیکھیں' : 'Refresh rates'

  return (
    <div className={cn(hero && 'border-b border-border', className)}>
      <div
        className={cn(
          'flex flex-wrap items-center gap-x-7 gap-y-2',
          hero ? 'container justify-center py-3' : 'justify-between',
        )}
      >
        {hero && <h2 className="font-headline text-xl">{t('gold.title')}</h2>}
        {variant !== 'compact' &&
          (published.length ? (
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              {published.slice(0, 2).map((rate) => (
                <div key={rate.karat} className="text-sm">
                  <bdi>{rate.karat.toUpperCase()}</bdi> {t('gold.perTola')}
                  <bdi className="ms-2 font-medium text-primary">{formatPKR(rate.ratePerTola)}</bdi>
                  <time dateTime={rate.effectiveAt} dir="ltr" className="block text-xs text-muted-foreground">
                    {pakistanTime.format(new Date(rate.effectiveAt))} PKT
                  </time>
                  <span className="block text-xs text-muted-foreground">{sourceLabel(rate.source, rtl)}</span>
                </div>
              ))}
            </div>
          ) : (
            <span role="status" className="text-sm text-muted-foreground">
              {isLoading ? t('gold.loading') : t('gold.unavailable')}
            </span>
          ))}
        {published.length || variant === 'compact' ? (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" className="px-2 text-primary">
                {variant === 'compact' ? t('gold.title') : rtl ? 'تمام ریٹ' : 'All rates'} <ChevronDown />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogTitle className="pe-8 font-headline text-2xl">{t('gold.title')}</DialogTitle>
              <DialogDescription>
                {rtl
                  ? 'ریٹ پاکستانی روپے میں ہیں۔ ہر زیور کی قیمت الگ مقرر ہوتی ہے۔'
                  : 'Reference gold rates in PKR. The price for a finished piece is shown on its own page.'}
              </DialogDescription>
              {!published.length && <p role="status">{isLoading ? t('gold.loading') : t('gold.unavailable')}</p>}
              {published.map((rate) => (
                <div key={rate.karat} className="border-t border-border pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <strong className="text-primary">{rate.karat.toUpperCase()}</strong>
                    <time dateTime={rate.effectiveAt} dir="ltr" className="text-xs text-muted-foreground">
                      {pakistanTime.format(new Date(rate.effectiveAt))} PKT
                    </time>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{sourceLabel(rate.source, rtl)}</p>
                  <dl className="mt-2 flex flex-wrap justify-between gap-3 text-sm tabular-nums">
                    {[rate.ratePerTola, rate.ratePer10g, rate.ratePerGram].map((value, i) => (
                      <div key={i}>
                        <dt className="text-muted-foreground">
                          {(rtl ? ['تولہ', '۱۰ گرام', 'گرام'] : ['Tola', '10 g', '1 g'])[i]}
                        </dt>
                        <dd dir="ltr">{value > 0 ? formatPKR(value) : '—'}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
              <Button variant="outline" onClick={refresh} disabled={isLoading}>
                <RefreshCw className={isLoading ? 'animate-spin' : ''} /> {refreshLabel}
              </Button>
            </DialogContent>
          </Dialog>
        ) : (
          <Button variant="ghost" size="icon" aria-label={refreshLabel} disabled={isLoading} onClick={refresh}>
            <RefreshCw className={isLoading ? 'animate-spin' : ''} />
          </Button>
        )}
      </div>
    </div>
  )
}
