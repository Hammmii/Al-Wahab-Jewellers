'use client'

import { cloneElement, useCallback, useEffect, useId, useRef, useState, type ReactElement } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { clearOrderReceipt, rememberOrderReceipt } from '@/lib/stores/order-receipt'
import { PAYMENT_PROOF_MAX_BYTES, PAYMENT_PROOF_MAX_MB } from '@/lib/payment-proof'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { EmptyState, Section } from '@/components/common'
import { useCart, useCartSubtotal, type CartItem } from '@/lib/stores/cart'
import { useHydrated } from '@/lib/stores/use-hydrated'
import { formatPKR } from '@/lib/format'
import { orderSchema } from '@/lib/validations'
import { z } from 'zod'

// The checkout form only collects customer/payment details; cart items are
// merged in before calling the API. We therefore validate without `items`.
const checkoutFormSchema = orderSchema.omit({ items: true })
type CheckoutFormInput = z.infer<typeof checkoutFormSchema>
import { IconCart } from '@/components/icons'
import { useLang } from '@/lib/i18n/language-context'
import { useToast } from '@/hooks/use-toast'

const orderItems = (items: CartItem[]) => items.map(({ productId, variantId, quantity, price }) => ({
  productId, variantId, quantity, expectedPrice: price,
}))

const priceChange = z.object({
  error: z.literal('price_changed'),
  changes: z.array(z.object({ variantId: z.string().uuid(), price: z.number().nonnegative() })),
})

export default function CheckoutPage() {
  const hydrated = useHydrated()
  const router = useRouter()
  const { t, rtl } = useLang()
  const { toast } = useToast()
  const items = useCart((s) => s.items)
  const subtotal = useCartSubtotal()
  const clear = useCart((s) => s.clear)
  const [priceState, setPriceState] = useState<'checking' | 'ready' | 'failed' | 'unavailable' | 'stock'>('checking')
  const [previousTotal, setPreviousTotal] = useState<number | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormInput>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: { paymentMethod: 'cod' },
  })

  const uploadedProof = useRef<{ file: File; path: string } | null>(null)
  const orderIssue = useRef<HTMLDivElement>(null)
  const [focusIssue, setFocusIssue] = useState(false)

  useEffect(() => { clearOrderReceipt() }, [])
  useEffect(() => {
    if (focusIssue && orderIssue.current) {
      orderIssue.current.focus()
      setFocusIssue(false)
    }
  }, [focusIssue, priceState, previousTotal])

  const paymentMethod = watch('paymentMethod')

  const applyPriceChange = useCallback((response: unknown) => {
    const result = priceChange.safeParse(response)
    if (!result.success) return false
    const prices = new Map(result.data.changes.map((change) => [change.variantId, change.price]))
    setPreviousTotal(subtotal)
    useCart.setState((state) => ({
      items: state.items.map((item) => {
        const price = item.variantId ? prices.get(item.variantId) : undefined
        return price == null ? item : { ...item, price }
      }),
    }))
    return true
  }, [subtotal])

  useEffect(() => {
    if (!hydrated || !items.length) return
    const controller = new AbortController()
    setPriceState('checking')
    fetch('/api/orders/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderItems(items)),
      signal: controller.signal,
    }).then(async (res) => {
      const json = await res.json()
      if (controller.signal.aborted || applyPriceChange(json)) return
      if (res.ok && json.success) setPriceState('ready')
      else if (json.error === 'insufficient_stock') setPriceState('stock')
      else setPriceState(json.error === 'variant_not_found' ? 'unavailable' : 'failed')
    }).catch(() => {
      if (!controller.signal.aborted) setPriceState('failed')
    })
    return () => controller.abort()
  }, [applyPriceChange, hydrated, items, attempt])

  const uploadPaymentProof = async (file: File): Promise<string | null> => {
    if (uploadedProof.current?.file === file) return uploadedProof.current.path
    const formData = new FormData()
    formData.set('file', file)
    const res = await fetch('/api/upload/payment-proof', { method: 'POST', body: formData })
    const json = await res.json().catch(() => ({}))
    if (!res.ok || !json.success || typeof json.path !== 'string') {
      toast({
        title: t('order.uploadFailed'),
        description: json.message || t('order.uploadFailed'),
        variant: 'destructive',
      })
      return null
    }
    uploadedProof.current = { file, path: json.path }
    return json.path
  }

  const placeOrder = async (data: CheckoutFormInput) => {
    if (priceState !== 'ready' || previousTotal != null) return
    let paymentProofPath: string | undefined

    if (data.paymentMethod === 'bank_transfer') {
      if (!paymentProofFile) {
        toast({
          title: t('order.paymentProofRequired'),
          variant: 'destructive',
        })
        return
      }
      const path = await uploadPaymentProof(paymentProofFile)
      if (!path) return
      paymentProofPath = path
    }

    if (items.some((i) => !i.variantId)) {
      toast({
        title: t('order.unavailableError'),
        variant: 'destructive',
      })
      return
    }

    const payload = {
      ...data,
      items: orderItems(items),
      paymentProofPath,
    }

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    const json = await res.json().catch(() => ({}))

    if (!res.ok || !json.success) {
      if (applyPriceChange(json)) {
        setFocusIssue(true)
        return
      }
      if (json.error === 'insufficient_stock' || json.error === 'variant_not_found') {
        setPriceState(json.error === 'insufficient_stock' ? 'stock' : 'unavailable')
        setFocusIssue(true)
        return
      }
      if (json.error === 'invalid_payment_proof') uploadedProof.current = null
      toast({
        title: json.error === 'invalid_payment_proof' ? t('order.uploadFailed') : t('order.orderFailed'),
        description: json.message,
        variant: 'destructive',
      })
      return
    }

    if (typeof json.orderNumber === 'string' && /^[A-F0-9]{8}$/.test(json.orderNumber)) {
      rememberOrderReceipt({ orderNumber: json.orderNumber, paymentMethod: data.paymentMethod })
    }
    clear()
    router.replace('/checkout/success')
  }

  const onSubmit = async (data: CheckoutFormInput) => {
    try {
      await placeOrder(data)
    } catch {
      toast({
        title: rtl ? 'رابطہ منقطع ہو گیا' : 'Connection lost',
        description: rtl
          ? 'دوبارہ آرڈر کرنے سے پہلے دکان سے تصدیق کریں۔'
          : 'Please check with the shop before placing the order again.',
        variant: 'destructive',
      })
    }
  }

  if (!hydrated) {
    return <Section spacing="tight"><div className="h-48 animate-pulse rounded-xl bg-card" aria-busy="true" /></Section>
  }

  if (items.length === 0) {
    return (
      <Section spacing="tight">
        <EmptyState
          heading="h1"
          icon={<IconCart className="h-10 w-10" />}
          title={t('order.nothingToCheckout')}
          description={t('cart.emptyDesc')}
          action={
            <Button asChild>
              <Link href="/collections">{t('cta.browseCollection')}</Link>
            </Button>
          }
        />
      </Section>
    )
  }

  return (
    <Section spacing="tight">
      <h1 className="mb-8 font-headline text-3xl text-foreground md:text-4xl">{t('order.title')}</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <div className="surface-card rounded-xl p-4 sm:p-6">
            <h2 className="font-headline text-xl text-foreground">{t('order.contact')}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label={t('order.name')} error={errors.customerName?.message}>
                <Input {...register('customerName')} autoComplete="name" />
              </Field>
              <Field label={t('order.phone')} error={errors.phone?.message}>
                <Input {...register('phone')} placeholder="0300 1234567" type="tel" dir="ltr" autoComplete="tel" />
              </Field>
              <Field label={t('order.email')} error={errors.email?.message}>
                <Input type="email" dir="ltr" {...register('email')} autoComplete="email" spellCheck={false} />
              </Field>
            </div>
          </div>

          <div className="surface-card rounded-xl p-4 sm:p-6">
            <h2 className="font-headline text-xl text-foreground">{t('order.address')}</h2>
            <div className="mt-4 grid gap-4">
              <Field label={t('order.addressLine')} error={errors.address?.line1?.message}>
                <Input {...register('address.line1')} autoComplete="address-line1" />
              </Field>
              <Field label={rtl ? 'فلیٹ، منزل یا قریبی نشانی (اختیاری)' : 'Flat, floor or landmark (optional)'} error={errors.address?.line2?.message}>
                <Input {...register('address.line2')} autoComplete="address-line2" maxLength={200} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('order.city')} error={errors.address?.city?.message}>
                  <Input {...register('address.city')} autoComplete="address-level2" />
                </Field>
                <Field label={t('order.province')} error={errors.address?.province?.message}>
                  <Input {...register('address.province')} autoComplete="address-level1" />
                </Field>
              </div>
              <Field label={t('order.postal')} error={errors.address?.postalCode?.message}>
                <Input {...register('address.postalCode')} autoComplete="postal-code" maxLength={20} />
              </Field>
            </div>
          </div>

          <div className="surface-card rounded-xl p-4 sm:p-6">
            <h2 className="font-headline text-xl text-foreground">{t('order.payment')}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-4 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <input type="radio" value="cod" {...register('paymentMethod')} onClick={() => setPaymentProofFile(null)} className="accent-[hsl(var(--primary))]" />
                <span>
                  <span className="block font-medium text-foreground">{t('order.cod')}</span>
                  <span className="text-sm text-muted-foreground">{t('order.codDesc')}</span>
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-4 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <input type="radio" value="bank_transfer" {...register('paymentMethod')} className="accent-[hsl(var(--primary))]" />
                <span>
                  <span className="block font-medium text-foreground">{t('order.bank')}</span>
                  <span className="text-sm text-muted-foreground">{rtl ? 'ادائیگی کا ثبوت ضروری ہے' : 'Payment proof required'}</span>
                </span>
              </label>
            </div>

            {paymentMethod === 'bank_transfer' && (
              <div className="mt-4">
                <p className="mb-3 text-sm">
                  <Link href="/contact" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                    {rtl ? 'بینک کی تفصیلات کے لیے رابطہ کریں' : 'Contact the shop for bank details'}
                  </Link>
                </p>
                <Field label={t('order.paymentProof')}>
                  <Input
                    type="file"
                    required
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file && file.size > PAYMENT_PROOF_MAX_BYTES) {
                        e.target.value = ''
                        setPaymentProofFile(null)
                        toast({ title: rtl ? `فائل ${PAYMENT_PROOF_MAX_MB} ایم بی سے زیادہ ہے` : `Choose a file up to ${PAYMENT_PROOF_MAX_MB} MB`, variant: 'destructive' })
                        return
                      }
                      setPaymentProofFile(file ?? null)
                    }}
                  />
                </Field>
                {paymentProofFile ? (
                  <p className="mt-2 break-all text-xs text-muted-foreground">{paymentProofFile.name}</p>
                ) : (
                  <p className="mt-2 text-xs text-muted-foreground">{t('order.paymentProofDesc')} · JPG, PNG, WebP, PDF · ≤ {PAYMENT_PROOF_MAX_MB} MB</p>
                )}
              </div>
            )}

            <div className="mt-4">
              <Field label={t('order.notes')} error={errors.notes?.message}>
                <Textarea rows={3} maxLength={1000} {...register('notes')} />
              </Field>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="surface-card sticky top-20 rounded-xl p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-xl text-foreground">{t('order.yourOrder')}</h2>
              <Link href="/cart" className="text-sm text-primary underline underline-offset-4">{t('nav.cart')}</Link>
            </div>
            <ul className="mt-4 space-y-3">
              {items.map((item) => (
                <li key={`${item.productId}::${item.variantId ?? ''}`} className="flex flex-wrap justify-between gap-2 break-words text-sm">
                  <span className="text-muted-foreground">
                    {item.name} <bdi>× {item.quantity}</bdi>
                    <span className="block text-xs">{[item.metalPurity?.toUpperCase(), item.size].filter(Boolean).join(' · ')}</span>
                  </span>
                  <span className="text-foreground">{formatPKR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <Separator className="my-4" />
            <div className="flex flex-wrap justify-between gap-2 text-lg font-semibold">
              <span>{t('cart.total')}</span>
              <span className="text-primary">{formatPKR(subtotal)}</span>
            </div>
            {priceState === 'checking' && <p role="status" className="mt-3 text-sm">{rtl ? 'قیمتوں کی تصدیق جاری ہے…' : 'Checking current prices…'}</p>}
            {(priceState === 'stock' || priceState === 'unavailable') && (
              <div ref={orderIssue} tabIndex={-1} role="alert" className="mt-4 scroll-mt-24 rounded-lg border border-rose-300/30 p-3 text-sm text-rose-300">
                <p>{t(priceState === 'stock' ? 'order.stockError' : 'order.unavailableError')}</p>
                <Link href="/cart" className="mt-2 inline-flex min-h-11 items-center underline underline-offset-4">
                  {rtl ? 'ٹوکری میں واپس جائیں' : 'Return to cart'}
                </Link>
              </div>
            )}
            {priceState === 'failed' && (
              <div role="alert" className="mt-3 text-sm">
                <p>{rtl ? 'قیمتوں کی تصدیق نہیں ہو سکی۔ آپ کی ٹوکری محفوظ ہے۔' : 'We could not check current prices. Your cart is still saved.'}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button type="button" variant="outline" onClick={() => setAttempt(value => value + 1)}>
                    {rtl ? 'دوبارہ کوشش کریں' : 'Try again'}
                  </Button>
                  <Button asChild variant="link"><Link href="/contact">{t('nav.contact')}</Link></Button>
                </div>
              </div>
            )}
            {previousTotal != null && priceState !== 'stock' && priceState !== 'unavailable' && (
              <div ref={orderIssue} tabIndex={-1} role="alert" className="mt-4 scroll-mt-24 rounded-lg border border-primary/50 bg-primary/5 p-3 text-sm">
                <p>{rtl ? 'قیمتیں بدل گئی ہیں۔ براہ کرم نئی رقم چیک کریں۔' : 'Prices have changed. Please review the updated total.'}</p>
                <p className="mt-1 text-muted-foreground">{rtl ? 'پہلے' : 'Previous total'} <bdi>{formatPKR(previousTotal)}</bdi></p>
                <Button type="button" className="mt-2 w-full whitespace-normal px-1" disabled={priceState !== 'ready'} onClick={() => setPreviousTotal(null)}>
                  {rtl ? 'نئی رقم منظور ہے' : 'Accept updated total'}
                </Button>
              </div>
            )}
            <Button type="submit" size="lg" className="mt-5 w-full bg-primary text-primary-foreground hover:bg-primary/90" disabled={isSubmitting || previousTotal != null || priceState !== 'ready'}>
              {isSubmitting ? t('order.placing') : t('order.placeOrder')}
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">{rtl ? 'دکان آرڈر کی تصدیق کے لیے رابطہ کرے گی۔' : 'The shop will contact you to confirm your order.'}</p>
          </div>
        </div>
      </form>
    </Section>
  )
}

type LinkedInput = { id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }

function Field({ label, error, children }: { label: string; error?: string; children: ReactElement<LinkedInput> }) {
  const id = useId()
  const { rtl } = useLang()
  const errorId = `${id}-error`
  const descriptions = [children.props['aria-describedby'], error ? errorId : undefined].filter(Boolean).join(' ')
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
      {cloneElement(children, { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': descriptions || undefined })}
      {error && (
        <p id={errorId} className="mt-1 text-sm text-rose-300">
          {rtl ? 'براہ کرم اس خانے میں درست معلومات درج کریں۔' : error}
        </p>
      )}
    </div>
  )
}
