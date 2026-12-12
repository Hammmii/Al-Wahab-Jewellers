'use client'

import { useState } from 'react'
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useGoldRates } from '@/context/GoldRateContext'
import { formatPKR } from '@/lib/format'
import { KARATS, rateFor, type Karat } from '@/lib/gold-rates'
import { useLang } from '@/lib/i18n/language-context'
import { goldRateUpdateSchema } from '@/lib/validations/gold-rates'

const pakistanTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Karachi', day: 'numeric', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit',
})

export function GoldRateManager() {
  const { t, rtl } = useLang()
  const { rates, refresh, isLoading } = useGoldRates()
  const [draft, setDraft] = useState<Partial<Record<Karat, string>>>({})
  const [review, setReview] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  const saving = status === 'saving'

  const entered = KARATS.flatMap((karat) => {
    const text = draft[karat]?.trim()
    if (!text) return []
    return [{ karat, ratePerTola: /^\d{1,10}$/.test(text) ? Number(text) : NaN }]
  })
  const update = goldRateUpdateSchema.safeParse({ rates: entered })
  const invalid = entered.filter(({ ratePerTola }) => !(ratePerTola > 0))

  const publish = async () => {
    if (!update.success || saving) return
    setStatus('saving')
    try {
      const res = await fetch('/api/admin/gold-rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(update.data),
      })
      if (!res.ok || !(await res.json()).success) {
        setStatus('failed')
        return
      }
      setDraft({})
      setStatus('saved')
      setReview(false)
    } catch {
      setStatus('failed')
    } finally {
      refresh()
    }
  }

  const current = (karat: Karat) => {
    const rate = rateFor(rates, karat)
    if (isLoading) return t('gold.loading')
    if (!rate || rate.ratePerTola <= 0) return t('gold.unavailable')
    return formatPKR(rate.ratePerTola)
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-headline text-3xl">{t('admin.goldRatesNav')}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {rtl ? 'ملتان سرافہ بازار کا فی تولہ ریٹ پورے روپے میں درج کریں۔ خالی خانوں کے ریٹ تبدیل نہیں ہوں گے۔'
            : 'Enter the verified Multan Sarafa Bazar rate per tola in whole PKR. Leave a field blank to keep its current rate.'}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {KARATS.map((karat) => {
          const row = rateFor(rates, karat)
          const hasError = invalid.some((entry) => entry.karat === karat)
          return (
            <div key={karat} className="surface-card min-w-0 rounded-xl p-4 md:p-5">
              <h2 className="flex flex-wrap items-center justify-between gap-2">
                <bdi className="text-lg font-semibold text-primary">{karat.toUpperCase()}</bdi>
                <bdi className="font-medium tabular-nums">{current(karat)}</bdi>
              </h2>
              <div className="mt-1 min-h-5 text-sm text-muted-foreground">
                {row && row.ratePerTola > 0 && (
                  <time dir="ltr" dateTime={row.effectiveAt}>{pakistanTime.format(new Date(row.effectiveAt))} PKT</time>
                )}
              </div>
              <label className="mt-5 block text-sm">
                <span className="sr-only">{karat.toUpperCase()} </span>
                {rtl ? 'نیا ریٹ فی تولہ (روپے)' : 'New rate per tola (PKR)'}
                <Input
                  className="mt-2 h-11 tabular-nums"
                  inputMode="numeric"
                  autoComplete="off"
                  dir="ltr"
                  value={draft[karat] ?? ''}
                  aria-invalid={hasError}
                  onChange={(event) => {
                    setDraft({ ...draft, [karat]: event.target.value })
                    setStatus('idle')
                  }}
                />
                {hasError && (
                  <span role="alert" className="mt-2 block text-rose-300">
                    {rtl ? 'صفر سے بڑا عدد لکھیں، زیادہ سے زیادہ دس ہندسے۔' : 'Enter a positive whole number up to 10 digits.'}
                  </span>
                )}
              </label>
            </div>
          )
        })}
      </div>
      <p className="text-sm text-muted-foreground">
        {rtl ? 'فی گرام اور دس گرام کے ریٹ خود بخود حساب کیے جائیں گے۔ زیورات کی قیمتیں تبدیل نہیں ہوں گی۔'
          : 'The shop rate per gram and per 10 g is calculated automatically. Product prices stay unchanged.'}
      </p>
      <AlertDialog open={review} onOpenChange={(open) => {
        if (!saving) {
          setReview(open)
          setStatus('idle')
        }
      }}>
        <AlertDialogTrigger asChild>
          <Button className="w-full sm:w-auto" disabled={isLoading || !update.success}>
            {rtl ? 'تبدیلیوں کا جائزہ لیں' : 'Review changes'}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="max-h-[90svh] w-[calc(100%-2rem)] overflow-y-auto rounded-xl p-4 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle>{rtl ? 'ریٹ شائع کریں؟' : 'Publish these rates?'}</AlertDialogTitle>
            <AlertDialogDescription>
              {rtl ? 'فی تولہ ریٹ کی تصدیق کریں۔' : 'Check the current and new prices per tola before publishing.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {entered.map(({ karat, ratePerTola }) => (
            <div key={karat} className="border-t border-border pt-3 text-sm">
              <h3 className="font-medium text-primary">{karat.toUpperCase()}</h3>
              <div className="mt-1 flex flex-wrap justify-between gap-2">
                <span className="text-muted-foreground">{rtl ? 'موجودہ' : 'Current'} <bdi>{current(karat)}</bdi></span>
                <strong>{rtl ? 'نیا' : 'New'} <bdi>{formatPKR(ratePerTola)}</bdi></strong>
              </div>
            </div>
          ))}
          {status === 'failed' && (
            <p role="alert" className="text-sm text-rose-300">
              {rtl ? 'تصدیق نہیں ہو سکی۔ دوبارہ کوشش سے پہلے موجودہ ریٹ دیکھ لیں۔'
                : 'Couldn’t confirm the update. Check the current rates before retrying.'}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>{rtl ? 'واپس' : 'Go back'}</AlertDialogCancel>
            <Button disabled={saving} onClick={publish} className="bg-primary text-primary-foreground hover:bg-primary/90">
              {saving ? t('cta.sending') : rtl ? 'شائع کریں' : 'Publish rates'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {status === 'saved' && <p role="status" className="text-primary">{rtl ? 'ریٹ محفوظ ہو گئے۔' : 'Gold rates saved.'}</p>}
    </div>
  )
}
