'use client'

import { useId, useState } from 'react'
import Link from 'next/link'
import { ChevronDown, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useHydrated } from '@/lib/stores/use-hydrated'
import { publicImageUrl } from '@/lib/storage'
import { fromPrice, primaryImage, type MetalPurity, type Product } from '@/lib/domain'
import { Price } from '@/components/common'
import GoldRateDisplay from '@/components/GoldRateDisplay'
import { ProductGallery } from './product-gallery'
import { useCart, useWishlist } from '@/lib/stores/cart-wishlist-stores'
import { useToast } from '@/hooks/use-toast'
import { formatGrams, phoneE164 } from '@/lib/format'
import { IconCart, IconHeart } from '@/components/icons'
import { siteConfig } from '@/lib/site'
import { cn } from '@/lib/utils'
import { useLang } from '@/lib/i18n/language-context'

function purityLabel(purity: MetalPurity, rtl: boolean) {
  return purity === 'silver' ? (rtl ? 'چاندی' : 'Silver') : purity.toUpperCase()
}

function getInitialOption(product: Product, initialPurity?: string) {
  const matching = product.variants.filter((option) => option.metalPurity === initialPurity)
  const options = matching.length ? matching : product.variants
  const price = fromPrice({ ...product, variants: options })
  return (
    options.find((option) => option.stock > 0 && option.price === price) ??
    options.find((option) => option.price === price) ??
    options[0]
  )
}

export function ProductDetail({ product, initialPurity }: { product: Product; initialPurity?: string }) {
  const addItem = useCart((s) => s.addItem)
  const toggleWishlist = useWishlist((s) => s.toggle)
  const { toast } = useToast()
  const { t, rtl } = useLang()
  const optionGroup = useId()

  const [variantId, setVariantId] = useState(() => getInitialOption(product, initialPurity)?.id ?? '')
  const [requested, setQuantity] = useState(1)

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0]
  const hydrated = useHydrated()
  const saved = useWishlist((s) => s.ids.includes(product.id))
  const wished = hydrated && saved
  const cartQuantity = useCart((s) => s.items.find((item) => item.variantId === variant?.id)?.quantity ?? 0)
  const inCart = hydrated ? cartQuantity : 0
  const remaining = Math.max(0, (variant?.stock ?? 0) - inCart)
  const quantity = Math.min(requested, remaining)
  const image = primaryImage(product)

  const productLink = `${siteConfig.url}/collections/${encodeURIComponent(product.slug)}`
  const variantSummary = variant
    ? [
        purityLabel(variant.metalPurity, rtl),
        variant.size,
        variant.weightGrams ? formatGrams(variant.weightGrams) : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : ''
  const enquiry = [
    rtl
      ? `السلام علیکم، مجھے ${product.name} کے بارے میں معلومات چاہیے۔`
      : `Assalam-o-alaikum, I’d like to ask about ${product.name}.`,
    variantSummary,
    productLink,
  ]
    .filter(Boolean)
    .join('\n')
  const enquiryUrl = `https://wa.me/${phoneE164(siteConfig.whatsapp).replace('+', '')}?text=${encodeURIComponent(enquiry)}`

  const handleAdd = () => {
    if (!variant || quantity < 1 || quantity > remaining) return
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        image: image ? publicImageUrl(image.storagePath) : undefined,
        name: product.name,
        variantId: variant.id,
        price: variant.price,
        metalPurity: variant.metalPurity,
        size: variant.size ?? undefined,
      },
      quantity,
    )
    setQuantity(1)
    toast({ title: t('product.added'), description: `${quantity} × ${product.name}` })
  }

  return (
    <>
      <nav aria-label={rtl ? 'صفحے کا راستہ' : 'Breadcrumb'} className="mb-5 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <li>
            <Link href="/collections" className="underline-offset-4 hover:text-primary hover:underline">
              {t('product.collection')}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="min-w-0 break-words text-foreground">
            <bdi>{product.name}</bdi>
          </li>
        </ol>
      </nav>

      <div className="grid items-start gap-7 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14 xl:gap-20">
        <div className="min-w-0 lg:sticky lg:top-24">
          <ProductGallery images={product.images} name={product.name} />
        </div>

        <div className="min-w-0">
          {product.metalType && (
            <p className="mb-2 text-sm font-medium text-primary">
              <bdi>{product.metalType}</bdi>
            </p>
          )}
          <h1 className="break-words font-headline text-4xl text-foreground md:text-5xl">
            <bdi>{product.name}</bdi>
          </h1>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3" aria-live="polite">
            <div>
              <p className="mb-1 text-sm text-muted-foreground">{rtl ? 'فی زیور قیمت' : 'Price per piece'}</p>
              {variant ? (
                <Price amount={variant.price} size="xl" />
              ) : (
                <p className="font-headline text-2xl text-foreground">
                  {rtl ? 'قیمت معلوم کریں' : 'Enquire for a price'}
                </p>
              )}
            </div>
            {variant && variant.metalPurity !== 'silver' && <GoldRateDisplay variant="compact" />}
          </div>
          {variant && variant.metalPurity !== 'silver' && (
            <p className="mt-2 text-sm text-muted-foreground">
              {rtl
                ? 'سونے کا ریٹ حوالہ ہے۔ زیور کی قیمت اوپر درج ہے۔'
                : 'Gold rates are a reference. The listed price is for this piece.'}
            </p>
          )}

          {product.variants.length > 1 && (
            <fieldset className="mt-6 min-w-0">
              <legend className="mb-2 text-sm font-medium text-foreground">
                {rtl ? 'آپشن منتخب کریں' : 'Select an option'}
              </legend>
              <div className="grid grid-cols-1 gap-2 min-[440px]:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                {product.variants.map((option) => (
                  <label key={option.id} className="relative min-w-0 cursor-pointer">
                    <input
                      type="radio"
                      name={optionGroup}
                      value={option.id}
                      checked={option.id === variant?.id}
                      onChange={() => {
                        setVariantId(option.id)
                        setQuantity(1)
                      }}
                      className="peer sr-only"
                    />
                    <span className="flex min-h-14 flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 text-sm transition-colors hover:border-primary/60 peer-checked:border-primary peer-checked:bg-primary/10 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background">
                      <span className="min-w-0 break-words">
                        <span className="block font-medium">{purityLabel(option.metalPurity, rtl)}</span>
                        {(option.size || option.weightGrams) && (
                          <span className="block text-xs text-muted-foreground">
                            {option.size && <bdi>{option.size}</bdi>}
                            {option.size && option.weightGrams ? ' · ' : null}
                            {option.weightGrams ? <bdi>{formatGrams(option.weightGrams)}</bdi> : null}
                          </span>
                        )}
                      </span>
                      {option.stock > 0 ? (
                        <Price amount={option.price} size="sm" />
                      ) : (
                        <span className="text-xs text-muted-foreground">{rtl ? 'دستیاب نہیں' : 'Sold out'}</span>
                      )}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {variant && (
            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 border-y border-border py-4 text-sm">
              <dt className="text-muted-foreground">{t('product.purity')}</dt>
              <dd className="text-end">
                <bdi>{purityLabel(variant.metalPurity, rtl)}</bdi>
              </dd>
              {variant.weightGrams ? (
                <>
                  <dt className="text-muted-foreground">{t('product.weight')}</dt>
                  <dd className="text-end">
                    <bdi>{formatGrams(variant.weightGrams)}</bdi>
                  </dd>
                </>
              ) : null}
              {variant.size ? (
                <>
                  <dt className="text-muted-foreground">{t('product.size')}</dt>
                  <dd className="break-words text-end">
                    <bdi>{variant.size}</bdi>
                  </dd>
                </>
              ) : null}
              <dt className="text-muted-foreground">{rtl ? 'دستیابی' : 'Availability'}</dt>
              <dd className="text-end">
                {variant.stock > 0 ? (rtl ? 'دستیاب ہے' : 'In stock') : rtl ? 'دستیاب نہیں' : 'Out of stock'}
              </dd>
            </dl>
          )}

          {remaining > 0 && (
            <div className="mt-5 flex items-center justify-between gap-4">
              <span className="text-sm font-medium">{t('product.quantity')}</span>
              <div className="flex items-center rounded-lg border border-border">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setQuantity(quantity - 1)}
                  disabled={quantity <= 1}
                  aria-label={rtl ? 'مقدار کم کریں' : 'Decrease quantity'}
                >
                  −
                </Button>
                <output className="w-9 text-center text-sm font-medium tabular-nums">{quantity}</output>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={quantity >= remaining}
                  aria-label={rtl ? 'مقدار بڑھائیں' : 'Increase quantity'}
                >
                  +
                </Button>
              </div>
            </div>
          )}

          <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            {remaining > 0 ? (
              <Button type="button" size="lg" onClick={handleAdd} className="px-4">
                <IconCart aria-hidden="true" /> {t('product.addToCart')}
              </Button>
            ) : inCart ? (
              <Button asChild size="lg" className="px-4">
                <Link href="/cart">{t('nav.cart')}</Link>
              </Button>
            ) : (
              <Button asChild size="lg" className="px-4">
                <a href={enquiryUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle aria-hidden="true" /> {rtl ? 'واٹس ایپ پر پوچھیں' : 'Ask on WhatsApp'}
                </a>
              </Button>
            )}
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={() => toggleWishlist(product.id)}
              className={cn('px-3', wished && 'border-primary text-primary')}
              aria-pressed={wished}
            >
              <IconHeart aria-hidden="true" /> {wished ? t('product.saved') : t('product.save')}
            </Button>
          </div>

          {variant && variant.stock > 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">{t('trust.payment')}</p>
          ) : null}
          {(remaining > 0 || inCart > 0) && (
            <Button asChild variant="link" className="mt-2 px-0">
              <a href={enquiryUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" /> {rtl ? 'واٹس ایپ پر پوچھیں' : 'Ask on WhatsApp'}
              </a>
            </Button>
          )}

          <div className="mt-5 border-t border-border">
            {product.description && (
              <details className="group border-b border-border py-1">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                  {rtl ? 'زیور کی تفصیل' : 'About this piece'}
                  <ChevronDown
                    aria-hidden="true"
                    className="size-4 shrink-0 text-primary transition-transform group-open:rotate-180 motion-reduce:transition-none"
                  />
                </summary>
                <p className="whitespace-pre-line pb-4 leading-relaxed text-muted-foreground" dir="auto">
                  {product.description}
                </p>
              </details>
            )}
            <details className="group border-b border-border py-1">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                {rtl ? 'فٹنگ اور سائز' : 'Fit and sizing'}
                <ChevronDown
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary transition-transform group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <p className="pb-4 text-sm leading-relaxed text-muted-foreground">
                {rtl
                  ? 'انگوٹھی کے لیے اسی انگلی میں فٹ آنے والی انگوٹھی کا اندرونی قطر ناپیں۔ کڑے کے لیے کلائی کا گھیر اور چین کے لیے اپنی پسند کی لمبائی ناپیں۔ پیمائش کی اکائی کے ساتھ ہمیں بتائیں، ہم اس زیور کا سائز بتا دیں گے۔'
                  : 'For rings, measure the inside diameter of a ring that fits the same finger. For bracelets, measure around your wrist. For necklaces, measure a chain at your preferred length. Send your measurement and unit to the shop to check this piece’s fit.'}
              </p>
            </details>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            <Link href="/contact" className="underline underline-offset-4 hover:text-primary">
              {t('trust.location')}
            </Link>
          </p>
        </div>
      </div>
    </>
  )
}
