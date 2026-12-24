'use client'

import { ShopContact } from '@/components/common/shop-contact'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { useLang } from '@/lib/i18n/language-context'
import { quoteSchema } from './quote-schema'
import { cn } from '@/lib/utils'
import { IconRing, IconNecklace, IconBracelet, IconEarring } from '@/components/icons'

type Category = 'rings' | 'necklaces' | 'bracelets' | 'earrings'

const CATEGORIES: { id: Category; label: string; Icon: typeof IconRing }[] = [
  { id: 'rings', label: 'Ring', Icon: IconRing },
  { id: 'necklaces', label: 'Necklace', Icon: IconNecklace },
  { id: 'bracelets', label: 'Bracelet', Icon: IconBracelet },
  { id: 'earrings', label: 'Earrings', Icon: IconEarring },
]

/**
 * Honest "preview composer" (NOT AI). The visitor uploads a photo and
 * positions/scales a jewellery glyph on it to visualise scale and style.
 * No detection is claimed — this is a simple, transparent visualisation tool.
 */
export function PreviewComposer({ emailEnabled }: { emailEnabled: boolean }) {
  const { rtl, t } = useLang()
  const [badPhoto, setBadPhoto] = useState(false)
  const [error, setError] = useState('')
  const [photo, setPhoto] = useState<string | null>(null)
  const [category, setCategory] = useState<Category>('rings')
  const [scale, setScale] = useState(100)
  const [pos, setPos] = useState({ x: 50, y: 50 })
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const activeCat = CATEGORIES.find((c) => c.id === category)!
  const ActiveIcon = activeCat.Icon

  useEffect(() => {
    if (photo) return () => URL.revokeObjectURL(photo)
  }, [photo])

  const resetPhoto = () => {
    setPhoto(null)
    setPos({ x: 50, y: 50 })
    setScale(100)
    setBadPhoto(false)
  }

  const onPickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 12 * 1024 * 1024) {
      setBadPhoto(true)
      return
    }
    resetPhoto()
    setPhoto(URL.createObjectURL(file))
  }

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * 100
    const y = ((clientY - rect.top) / rect.height) * 100
    setPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) })
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    const form = new FormData(e.currentTarget)
    const payload = quoteSchema.safeParse({
      name: String(form.get('name') ?? '').trim(),
      email: String(form.get('email') ?? '').trim() || undefined,
      phone: String(form.get('phone') ?? '').trim(),
      ringId: `${activeCat.label} preview`,
    })
    if (!payload.success) {
      const field = payload.error.issues[0].path[0]
      setError(String(field))
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus()
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch('/api/virtual-try-on', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload.data),
      })
      if (!response.ok || !(await response.json()).success) {
        setError('delivery')
        return
      }
      resetPhoto()
      setDone(true)
    } catch {
      setError('delivery')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div role="status" className="surface-card flex flex-col items-center rounded-xl p-10 text-center">
        <ActiveIcon className="h-10 w-10 text-primary" />
        <h3 className="mt-4 font-headline text-2xl text-foreground">{t('contact.sentTitle')}</h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          {t('contact.sentDesc')}
        </p>
        <Button variant="outline" className="mt-6" onClick={() => setDone(false)}>
          {t('contact.sendAnother')}
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-6 lg:grid-cols-5">
      <div className="min-w-0 lg:col-span-3">
        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CATEGORIES.map(({ id, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === category}
              disabled={submitting}
              onClick={() => setCategory(id)}
              className={cn(
                'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-2 text-sm transition-colors',
                id === category ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/40',
              )}
            >
              <Icon className="size-5 shrink-0" /> {t(`cat.${id}`)}
            </button>
          ))}
        </div>
        <div
          ref={stageRef}
          className={cn('relative select-none overflow-hidden rounded-xl border border-border bg-card', photo ? 'h-[min(55svh,480px)]' : 'h-72 md:h-80')}
          onClick={(e) => photo && updateFromPointer(e.clientX, e.clientY)}
        >
          {photo ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt={rtl ? 'آپ کی تصویر' : 'Your photo'} draggable={false}
                onError={() => { resetPhoto(); setBadPhoto(true) }}
                className="absolute inset-0 h-full w-full object-contain" />
              <div
                aria-hidden
                className="absolute flex size-14 touch-none items-center justify-center rounded-full bg-background/40 text-primary shadow-md cursor-grab active:cursor-grabbing"
                style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: `translate(-50%, -50%) scale(${scale / 100})` }}
                onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
                onPointerMove={(e) => {
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) updateFromPointer(e.clientX, e.clientY)
                }}
              >
                <ActiveIcon className="size-12" />
              </div>
            </>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()}
              className="flex size-full flex-col items-center justify-center gap-4 p-5 text-muted-foreground hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary">
              <ActiveIcon className="size-14 text-primary" />
              <span className="rounded-lg bg-primary px-5 py-3 text-primary-foreground">{rtl ? 'تصویر منتخب کریں' : 'Choose a photo'}</span>
              <span className="text-sm">{t('tryon.trust2Body')}</span>
              <span className="text-xs" dir="ltr">JPEG, PNG, WebP · 12 MB</span>
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={onPickPhoto} className="hidden" />
        {badPhoto && <p role="alert" className="mt-3 text-sm">{rtl ? 'تصویر نہیں کھل سکی۔ ۱۲ ایم بی تک کی تصویر منتخب کریں۔' : 'Choose a readable JPEG, PNG or WebP up to 12 MB.'}</p>}
        {photo && (
          <div className="mt-4">
            <p className="mb-3 text-sm text-muted-foreground">
              {rtl ? 'زیور کو کھینچیں، تصویر پر ٹیپ کریں، یا نیچے سلائیڈر استعمال کریں۔' : 'Drag the symbol, tap the photo or use the sliders to position it.'}
            </p>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: t('product.size'), value: scale, min: 40, max: 220, change: setScale },
                { label: rtl ? 'افقی' : 'Horizontal', value: pos.x, min: 0, max: 100, change: (x: number) => setPos({ ...pos, x }) },
                { label: rtl ? 'عمودی' : 'Vertical', value: pos.y, min: 0, max: 100, change: (y: number) => setPos({ ...pos, y }) },
              ].map(({ label, value, min, max, change }) => (
                <label className="min-w-0 text-sm" key={label}>
                  {label}
                  <input type="range" dir="ltr" min={min} max={max} value={Math.round(value)}
                    onChange={(e) => change(Number(e.target.value))} className="block h-11 w-full accent-primary" />
                </label>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => fileRef.current?.click()}>{rtl ? 'تصویر بدلیں' : 'Change photo'}</Button>
              <Button variant="ghost" onClick={resetPhoto}>{rtl ? 'تصویر ہٹائیں' : 'Remove photo'}</Button>
            </div>
          </div>
        )}
      </div>

      {!emailEnabled ? (
        <div className="surface-card h-fit space-y-5 rounded-xl p-5 text-center lg:col-span-2">
          <h2 className="font-headline text-2xl">{rtl ? 'قیمت معلوم کریں' : 'Request a quote'}</h2>
          <p className="text-primary">{t(`cat.${category}`)}</p>
          <p className="text-sm text-muted-foreground">
            {rtl ? 'فون یا واٹس ایپ پر قیمت پوچھیں۔ تصویر آپ کے آلے پر رہے گی۔' : 'Ask the shop by phone or WhatsApp. Your photo stays on this device.'}
          </p>
          <ShopContact enquiry={rtl ? `${t(`cat.${category}`)} کی قیمت بتا دیں۔` : `Please share pricing for ${activeCat.label.toLowerCase()} designs.`} />
        </div>
      ) : <form onSubmit={submit} noValidate className="surface-card min-w-0 space-y-5 rounded-xl p-5 lg:col-span-2">
        <div>
          <h2 className="font-headline text-2xl">{rtl ? 'قیمت معلوم کریں' : 'Request a quote'}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {rtl ? 'صرف منتخب قسم اور رابطے کی معلومات بھیجی جائیں گی۔' : 'Only your contact details and selected category will be sent.'}
          </p>
          <p className="mt-2 text-primary">{t(`cat.${category}`)}</p>
        </div>
        <label className="block text-sm">
          {t('field.name')}
          <Input className="mt-1.5" name="name" autoComplete="name" required maxLength={80} aria-invalid={error === 'name'} aria-describedby={error === 'name' ? 'quote-error' : undefined} />
        </label>
        <label className="block text-sm">
          {t('field.phone')}
          <Input className="mt-1.5" name="phone" dir="ltr" type="tel" autoComplete="tel" required placeholder="0300 1234567" aria-invalid={error === 'phone'} aria-describedby={error === 'phone' ? 'quote-error' : undefined} />
        </label>
        <label className="block text-sm">
          {t('field.email')} {rtl ? '(اختیاری)' : '(optional)'}
          <Input className="mt-1.5" name="email" dir="ltr" type="email" autoComplete="email" aria-invalid={error === 'email'} aria-describedby={error === 'email' ? 'quote-error' : undefined} />
        </label>
        {error && (
          <p id="quote-error" role="alert" className="text-sm">
            {error === 'phone' ? (rtl ? 'درست پاکستانی موبائل نمبر درج کریں۔' : 'Enter a Pakistani mobile number.')
              : error === 'name' ? (rtl ? 'نام کے کم از کم دو حروف درج کریں۔' : 'Enter at least two characters for your name.')
              : error === 'email' ? (rtl ? 'درست ای میل درج کریں۔' : 'Enter a valid email address.')
              : <>{rtl ? 'تصدیق نہیں ہو سکی۔ دوبارہ کوشش کریں یا ' : 'We couldn’t confirm delivery. Please retry or '}
                <Link className="text-primary underline" href="/contact">{t('contact.title')}</Link></>}
          </p>
        )}
        <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90" disabled={submitting}>
          {submitting ? t('cta.sending') : rtl ? 'قیمت معلوم کریں' : 'Request a quote'}
        </Button>
      </form>}
    </div>
  )
}
