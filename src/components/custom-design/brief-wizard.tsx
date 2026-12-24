'use client'

import { ShopContact } from '@/components/common/shop-contact'


import { cloneElement, useEffect, useId, useRef, useState, type ReactElement } from 'react'
import Link from 'next/link'
import { z } from 'zod'
import { useLang } from '@/lib/i18n/language-context'
import { customDesignSchema } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { IconPurity } from '@/components/icons'

const PIECE_TYPES = ['Ring', 'Engagement', 'Bridal set', 'Necklace', 'Pendant', 'Earrings', 'Bangles', 'Other']
const OCCASIONS = ['Wedding', 'Engagement', 'Anniversary', 'Gift', 'Heirloom', 'Just for me']
const METALS = [
  { id: '22k-yellow', label: '22K Yellow', swatch: '#D4AF37' },
  { id: '21k-yellow', label: '21K Yellow', swatch: '#C9A227' },
  { id: '18k-white', label: '18K White', swatch: '#E5E4E2' },
  { id: 'rose', label: 'Rose Gold', swatch: '#B76E79' },
  { id: 'advise', label: "Not sure — advise me", swatch: 'transparent' },
]
const GEMS = ['None', 'Diamond', 'Emerald', 'Ruby', 'Sapphire', 'Kundan-Polki', 'Birthstone', 'I have my own stones']
const BUDGETS = [
  { id: 'under-100k', label: 'Under Rs 100K', min: 0, max: 100000 },
  { id: '100-300k', label: 'Rs 100K – 300K', min: 100000, max: 300000 },
  { id: '300-600k', label: 'Rs 300K – 600K', min: 300000, max: 600000 },
  { id: '600k-1m', label: 'Rs 600K – 1M', min: 600000, max: 1000000 },
  { id: '1m+', label: 'Rs 1M+', min: 1000000, max: null },
  { id: 'discuss', label: 'Prefer to discuss', min: null, max: null },
]
const TIMELINES = ['Flexible', 'Urgent', 'For a specific date']

const draftSchema = z.object({
  pieceType: z.string(),
  occasion: z.string(),
  words: z.string().max(1400),
  metal: z.string(),
  gems: z.array(z.string()),
  budget: z.string(),
  timeline: z.string(),
  date: z.string(),
  sourcing: z.string(),
  name: z.string(),
  phone: z.string(),
  city: z.string().max(80),
  email: z.string(),
})
type Brief = z.infer<typeof draftSchema>

const EMPTY: Brief = {
  pieceType: '', occasion: '', words: '', metal: '', gems: [],
  budget: '', timeline: '', date: '', sourcing: '', name: '', phone: '', city: '', email: '',
}
const STORAGE_KEY = 'alwahab-brief'

const URDU: Record<string, string> = {
  Ring: 'انگوٹھی', Engagement: 'منگنی', 'Bridal set': 'دلہن کا سیٹ', Necklace: 'ہار', Pendant: 'لاکٹ',
  Earrings: 'بالیاں', Bangles: 'چوڑیاں', Other: 'دیگر', Wedding: 'شادی', Anniversary: 'سالگرہ',
  Gift: 'تحفہ', Heirloom: 'خاندانی یادگار', 'Just for me': 'اپنے لیے',
  '22K Yellow': '۲۲ قیراط زرد', '21K Yellow': '۲۱ قیراط زرد', '18K White': '۱۸ قیراط سفید',
  'Rose Gold': 'گلابی سونا', 'Not sure — advise me': 'مشورہ دیں',
  None: 'کوئی نہیں', Diamond: 'ہیرا', Emerald: 'زمرد', Ruby: 'یاقوت', Sapphire: 'نیلم',
  'Kundan-Polki': 'کندن پولکی', Birthstone: 'پیدائشی پتھر', 'I have my own stones': 'میرے پاس پتھر ہیں',
  'Under Rs 100K': 'ایک لاکھ سے کم', 'Rs 100K – 300K': 'ایک سے تین لاکھ', 'Rs 300K – 600K': 'تین سے چھ لاکھ',
  'Rs 600K – 1M': 'چھ سے دس لاکھ', 'Rs 1M+': 'دس لاکھ یا زیادہ', 'Prefer to discuss': 'بات کر کے طے کریں',
  Flexible: 'کوئی جلدی نہیں', Urgent: 'فوری', 'For a specific date': 'مخصوص تاریخ کے لیے',
  'Buy gold from Al-Wahab at today’s rate': 'الوہاب سے سونا خریدیں', 'Exchange my old jewellery': 'پرانے زیور کا تبادلہ',
}

export function BriefWizard() {
  const { t, rtl } = useLang()
  const translate = (v: string) => rtl ? URDU[v] ?? v : v
  const steps = [t('custom.vision'), t('custom.details'), t('custom.budget'), t('custom.review')]
  const progress = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  const [restored, setRestored] = useState(false)
  const [invalid, setInvalid] = useState<string[]>([])
  const [step, setStep] = useState(0)
  const [brief, setBrief] = useState<Brief>(EMPTY)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [ref, setRef] = useState('')

  // Autosave in this tab so a half-finished brief survives a refresh.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = draftSchema.safeParse({ ...EMPTY, ...JSON.parse(saved) })
        if (parsed.success) setBrief(parsed.data)
      }
    } catch {
      /* ignore */
    }
    setRestored(true)
  }, [])
  useEffect(() => {
    if (!restored || done) return
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(brief))
    } catch {
      /* ignore */
    }
  }, [brief, restored, done])

  const set = (patch: Partial<Brief>) => {
    setInvalid((fields) => fields.filter((field) => !(field in patch)))
    setBrief((b) => ({ ...b, ...patch }))
  }
  const needsDate = brief.timeline === 'For a specific date'
  const timeline = needsDate && brief.date ? brief.date : brief.timeline
  const canNext = step === 0 ? !!brief.pieceType : step === 1 ? !!brief.metal : step === 2 ? !!brief.budget && TIMELINES.includes(brief.timeline) && (!needsDate || !!brief.date) : true

  const goTo = (next: number) => {
    setFailed(false)
    setStep(next)
    progress.current?.focus({ preventScroll: true })
    progress.current?.scrollIntoView({ block: 'start' })
  }
  const budget = BUDGETS.find((b) => b.id === brief.budget)

  const submit = async () => {
    const payload = {
      name: brief.name.trim(),
      email: brief.email.trim(),
      phone: brief.phone.trim(),
      jewelryType: brief.pieceType,
      goldType: brief.metal,
      budget: budget?.max ?? undefined,
      description: [
        `Budget: ${budget?.label}`,
        `Occasion: ${brief.occasion || '—'}`,
        `In their words: ${brief.words || '—'}`,
        `Gemstones: ${brief.gems.join(', ') || '—'}`,
        `Timeline: ${timeline}`,
        `Metal sourcing: ${brief.sourcing || '—'}`,
        `City: ${brief.city}`,
      ].join('\n'),
    }
    setFailed(false)
    const parsed = customDesignSchema.safeParse(payload)
    if (!parsed.success) {
      const fields = parsed.error.issues.map((issue) => String(issue.path[0]))
      setInvalid(fields)
      document.getElementById('brief-' + fields[0])?.focus()
      return
    }
    setInvalid([])
    setSubmitting(true)
    try {
      const res = await fetch('/api/custom-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) {
        setFailed(true)
        return
      }
      setRef(data.requestId ?? '')
      setDone(true)
      try { sessionStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
    } catch {
      setFailed(true)
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div role="status" className="surface-card flex flex-col items-center rounded-xl p-6 text-center">
        <span className="text-primary"><IconPurity className="h-10 w-10" /></span>
        <h3 className="mt-4 font-headline text-2xl">{t('custom.briefReceived')}</h3>
        <p className="mt-2 text-muted-foreground">{t('contact.sentDesc')}</p>
        {ref && <p className="mt-3 break-all font-mono text-sm text-primary" dir="ltr">{ref}</p>}
        <Button asChild variant="outline" className="mt-6"><Link href="/">{t('cta.backHome')}</Link></Button>
      </div>
    )
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-3">
      <div className="min-w-0 lg:col-span-2">
        <div ref={progress} tabIndex={-1} className="mb-4 grid scroll-mt-24 grid-cols-4 gap-2">
          {steps.map((label, i) => (
            <button
              type="button"
              key={i}
              disabled={i >= step || submitting}
              aria-current={i === step ? 'step' : undefined}
              onClick={() => goTo(i)}
              className={cn('min-h-11 border-t-2 text-start text-xs sm:text-sm',
                i <= step ? 'border-primary text-primary' : 'border-border text-muted-foreground')}
            >
              {i + 1}. {label}
            </button>
          ))}
        </div>
        <form noValidate className="surface-card rounded-xl p-4 md:p-8" onSubmit={(event) => {
          event.preventDefault()
          if (!canNext || submitting) return
          if (step < 3) goTo(step + 1)
          else void submit()
        }}>
          {/* Step 1 — Vision */}
          {step === 0 ? (
            <div className="space-y-6 animate-fade-in-up">
              <div>
                <Label id="brief-piece-label">{rtl ? 'آپ کیا بنوانا چاہتے ہیں؟' : 'What are we creating?'}</Label>
                <Chips labelledBy="brief-piece-label" value={brief.pieceType} options={PIECE_TYPES} onPick={(v) => set({ pieceType: v })} />
              </div>
              <div>
                <Label id="brief-occasion-label">{rtl ? 'موقع' : 'Occasion'}</Label>
                <Chips labelledBy="brief-occasion-label" value={brief.occasion} options={OCCASIONS} onPick={(v) => set({ occasion: v })} />
              </div>
              <label className="block">
                <Label>{rtl ? 'اپنے الفاظ میں (اختیاری)' : 'In your words (optional)'}</Label>
                <Textarea rows={3} value={brief.words} onChange={(e) => set({ words: e.target.value })} maxLength={1400} dir="auto" placeholder={rtl ? "مثلاً میری دادی کا کڑا، میرے نام کے ساتھ…" : "My grandmother’s bangle, with my initials…"} />
              </label>
            </div>
          ) : null}

          {/* Step 2 — Details */}
          {step === 1 ? (
            <div className="space-y-6 animate-fade-in-up">
              <div>
                <Label id="brief-metal-label">{rtl ? 'دھات اور قیراط' : 'Metal & karat'}</Label>
                <div role="group" aria-labelledby="brief-metal-label" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {METALS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={brief.metal === m.label}
                      onClick={() => set({ metal: m.label })}
                      className={cn(
                        'flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition-all',
                        brief.metal === m.label ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/40',
                      )}
                    >
                      <span className="h-4 w-4 shrink-0 rounded-full border border-border" style={{ background: m.swatch }} />
                      {translate(m.label)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Label id="brief-gems-label">{rtl ? 'پتھر منتخب کریں' : 'Gemstones (select any)'}</Label>
                <MultiChips labelledBy="brief-gems-label" value={brief.gems} options={GEMS} onToggle={(v) => set({ gems: brief.gems.includes(v) ? brief.gems.filter((g) => g !== v) : v === 'None' ? [v] : [...brief.gems.filter((g) => g !== 'None'), v] })} />
              </div>
            </div>
          ) : null}

          {/* Step 3 — Budget & timeline */}
          {step === 2 ? (
            <div className="space-y-6 animate-fade-in-up">
              <div>
                <Label id="brief-budget-label">{rtl ? 'بجٹ (روپے)' : 'Budget range'}</Label>
                <Chips labelledBy="brief-budget-label" value={budget?.label ?? ''} options={BUDGETS.map((b) => b.label)} onPick={(v) => set({ budget: BUDGETS.find((b) => b.label === v)?.id ?? '' })} />
              </div>
              <div>
                <Label id="brief-timeline-label">{rtl ? 'وقت' : 'Timeline'}</Label>
                <Chips labelledBy="brief-timeline-label" value={brief.timeline} options={TIMELINES} onPick={(v) => set({ timeline: v })} />
                {needsDate && (
                  <Input type="date" className="mt-3 min-h-11 max-w-xs" required aria-label={rtl ? 'مطلوبہ تاریخ' : 'Preferred date'}
                    value={brief.date} onChange={(e) => set({ date: e.target.value })} />
                )}
              </div>
              <div>
                <Label id="brief-sourcing-label">{rtl ? 'سونا کہاں سے لیں گے؟' : 'Metal sourcing'}</Label>
                <Chips labelledBy="brief-sourcing-label"
                  value={brief.sourcing}
                  options={['Buy gold from Al-Wahab at today’s rate', 'Exchange my old jewellery']}
                  onPick={(v) => set({ sourcing: v })}
                />
              </div>
            </div>
          ) : null}

          {/* Step 4 — You */}
          {step === 3 ? (
            <div className="space-y-4 animate-fade-in-up">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label={t('field.name')} error={invalid.includes('name') && (rtl ? '۲ سے ۸۰ حروف درج کریں۔' : 'Enter 2 to 80 characters.')}>
                  <Input aria-invalid={invalid.includes('name')} id="brief-name" required autoComplete="name" maxLength={80} value={brief.name} onChange={(e) => set({ name: e.target.value })} />
                </FormField>
                <FormField label={t('field.phone')} error={invalid.includes('phone') && (rtl ? 'درست پاکستانی موبائل نمبر درج کریں۔' : 'Enter a Pakistani mobile number.')}>
                  <Input aria-invalid={invalid.includes('phone')} id="brief-phone" required type="tel" dir="ltr" autoComplete="tel" value={brief.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="0300 1234567" />
                </FormField>
                <FormField label={t('field.email')} error={invalid.includes('email') && (rtl ? 'درست ای میل درج کریں۔' : 'Enter a valid email address.')}>
                  <Input aria-invalid={invalid.includes('email')} id="brief-email" required type="email" dir="ltr" autoComplete="email" value={brief.email} onChange={(e) => set({ email: e.target.value })} />
                </FormField>
                <FormField label={rtl ? 'شہر (اختیاری)' : 'City (optional)'}>
                  <Input autoComplete="address-level2" maxLength={80} value={brief.city} onChange={(e) => set({ city: e.target.value })} />
                </FormField>
              </div>
            </div>
          ) : null}

          {failed && <ShopContact />}
      {failed && (
            <p className="mt-4 text-sm" role="alert">
              {rtl ? 'تصدیق نہیں ہو سکی۔ دوبارہ کوشش کریں یا ' : 'We couldn’t confirm your request. Please retry or '}
              <Link className="text-primary underline" href="/contact">{t('contact.title')}</Link>
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-2">
            <Button type="button" variant="ghost" onClick={() => goTo(step - 1)} disabled={step === 0 || submitting}>{t('custom.back')}</Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90" type="submit" disabled={!canNext || submitting}>
              {step < 3 ? t('custom.continue') : submitting ? t('cta.sending') : t('custom.submit')}
            </Button>
          </div>
        </form>
      </div>

      {/* Live brief card */}
      <aside className="lg:col-span-1">
        <div className="surface-card sticky top-20 rounded-xl p-6">
          <h3 className="font-headline text-lg text-foreground">{t('custom.yourBrief')}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{t('custom.briefUpdates')}</p>
          <dl className="mt-4 space-y-2.5 text-sm">
            <Row label={rtl ? 'زیور' : 'Piece'} value={brief.pieceType} />
            <Row label={rtl ? 'موقع' : 'Occasion'} value={brief.occasion} />
            <Row label={rtl ? 'دھات' : 'Metal'} value={brief.metal} />
            <Row label={rtl ? 'پتھر' : 'Gemstones'} value={brief.gems.map(translate).join(', ')} />
            <Row label={rtl ? 'بجٹ' : 'Budget'} value={budget?.label} />
            <Row label={rtl ? 'وقت' : 'Timeline'} value={timeline} />
          </dl>
        </div>
      </aside>
    </div>
  )
}

/* ── small helpers ───────────────────────────────────────────── */
function Label({ id, children }: { id?: string; children: React.ReactNode }) {
  return <span id={id} className="mb-2.5 block text-sm font-medium text-foreground">{children}</span>
}
type LinkedInput = { id?: string; 'aria-describedby'?: string }
function FormField({ label, error, children }: { label: string; error?: string | false; children: ReactElement<LinkedInput> }) {
  const generatedId = useId()
  const id = children.props.id ?? generatedId
  const errorId = `${id}-error`
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
      {cloneElement(children, { id, 'aria-describedby': error ? errorId : undefined })}
      {error && <span id={errorId} role="alert" className="text-sm text-rose-300">{error}</span>}
    </div>
  )
}
function Row({ label, value }: { label: string; value?: string }) {
  const { rtl } = useLang()
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-end text-foreground">{(rtl && value ? URDU[value] ?? value : value) || '—'}</dd>
    </div>
  )
}
function Chips({ labelledBy, value, options, onPick }: { labelledBy: string; value: string; options: string[]; onPick: (v: string) => void }) {
  const { rtl } = useLang()
  return (
    <div role="group" aria-labelledby={labelledBy} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onPick(o)}
          className={cn(
            'min-h-11 rounded-full border px-3.5 py-1.5 text-sm transition-all',
            value === o ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/40',
          )}
        >
          {rtl ? URDU[o] ?? o : o}
        </button>
      ))}
    </div>
  )
}
function MultiChips({ labelledBy, value, options, onToggle }: { labelledBy: string; value: string[]; options: string[]; onToggle: (v: string) => void }) {
  const { rtl } = useLang()
  return (
    <div role="group" aria-labelledby={labelledBy} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value.includes(o)}
          onClick={() => onToggle(o)}
          className={cn(
            'min-h-11 rounded-full border px-3.5 py-1.5 text-sm transition-all',
            value.includes(o) ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/40',
          )}
        >
          {rtl ? URDU[o] ?? o : o}
        </button>
      ))}
    </div>
  )
}
