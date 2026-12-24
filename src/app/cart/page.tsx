'use client'

import { ConfirmClear } from '@/components/common/confirm-clear'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { EmptyState, Price, Section } from '@/components/common'
import { useCart, useCartSubtotal } from '@/lib/stores/cart'
import { useHydrated } from '@/lib/stores/use-hydrated'
import { formatPKR } from '@/lib/format'
import { IconCart } from '@/components/icons'
import { useLang } from '@/lib/i18n/language-context'

export default function CartPage() {
  const hydrated = useHydrated()
  const router = useRouter()
  const { t, rtl } = useLang()
  const items = useCart((s) => s.items)
  const updateQuantity = useCart((s) => s.updateQuantity)
  const removeItem = useCart((s) => s.removeItem)
  const clear = useCart((s) => s.clear)
  const subtotal = useCartSubtotal()

  const totalItems = items.reduce((n, i) => n + i.quantity, 0)

  const handleCheckout = () => {
    if (items.length === 0) return
    router.push('/checkout')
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
          title={t('cart.empty')}
          description={t('cart.emptyDesc')}
          action={
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/collections">{t('cta.browseCollection')}</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/wishlist">{t('nav.wishlist')}</Link>
              </Button>
            </div>
          }
        />
      </Section>
    )
  }

  return (
    <Section spacing="tight">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-medium uppercase tracking-luxury text-primary/80">
            {t('cart.selection')}
          </span>
          <h1 className="mt-2 font-headline text-3xl text-foreground md:text-4xl">{t('cart.title')}</h1>
        </div>
        <ConfirmClear label={t('cart.clear')} onClear={clear} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        {/* Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div key={`${item.productId}::${item.variantId ?? ''}`} className="surface-card flex gap-3 rounded-xl p-3 sm:gap-4 sm:p-4">
              <div className="relative h-20 w-16 shrink-0 sm:h-24 sm:w-24 overflow-hidden rounded-lg border border-border bg-card">
                {item.image ? (
                  <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
                ) : null}
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <Link href={`/collections/${item.slug}`} className="hover:text-primary">
                      <h3 className="break-words font-headline text-lg text-foreground">{item.name}</h3>
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {[item.metalPurity?.toUpperCase(), item.size].filter(Boolean).join(' · ') || ''}
                    </p>
                  </div>
                  <p className="whitespace-nowrap font-semibold text-primary">
                    {formatPKR(item.price * item.quantity)}
                  </p>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                  <div className="flex items-center rounded-md border border-border">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-11 w-11 rounded-none"
                      onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      aria-label={rtl ? `مقدار کم کریں: ${item.name}` : `Decrease quantity for ${item.name}`}
                    >
                      −
                    </Button>
                    <span className="w-10 text-center text-sm font-medium">{item.quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-11 w-11 rounded-none"
                      onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)}
                      aria-label={rtl ? `مقدار بڑھائیں: ${item.name}` : `Increase quantity for ${item.name}`}
                    >
                      +
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-11 px-2 text-muted-foreground hover:text-destructive"
                    onClick={() => removeItem(item.productId, item.variantId)}
                  >
                    {t('cart.remove')}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="surface-card sticky top-20 rounded-xl p-4 sm:p-6">
            <h2 className="font-headline text-xl text-foreground">{t('cart.summary')}</h2>
            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <span className="text-muted-foreground">
                  {t('cart.subtotal')} ({totalItems} {totalItems === 1 && !rtl ? 'item' : t('cart.items')})
                </span>
                <Price amount={subtotal} />
              </div>
              <Separator />
              <div className="flex flex-wrap justify-between gap-2 text-lg font-semibold" aria-live="polite">
                <span>{t('cart.total')}</span>
                <span className="text-primary">{formatPKR(subtotal)}</span>
              </div>

              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li>· {t('trust.payment')}</li>
                <li>· {t('trust.hallmarked')}</li>
              </ul>

              <Button className="h-auto min-h-12 w-full whitespace-normal bg-primary px-3 py-2 text-primary-foreground hover:bg-primary/90" size="lg" onClick={handleCheckout}>
                {t('cart.checkout')}
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/collections">{t('cta.continueShopping')}</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Section>
  )
}
