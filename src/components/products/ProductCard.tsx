'use client'

import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { type Product, type MetalPurity, fromPrice, primaryImage } from '@/lib/domain'
import { publicImageUrl } from '@/lib/storage'
import { useCart, useWishlist } from '@/lib/stores/cart-wishlist-stores'
import { useHydrated } from '@/lib/stores/use-hydrated'
import { Price } from '@/components/common'
import { IconCart, IconHeart, IconRing } from '@/components/icons'
import { useLang } from '@/lib/i18n/language-context'
import { useToast } from '@/hooks/use-toast'

export function ProductCard({ product, className, filterPurity, preload = false }: { product: Product; className?: string; filterPurity?: MetalPurity; preload?: boolean }) {
  const detailHref = `/collections/${product.slug}${filterPurity ? `?purity=${filterPurity}` : ''}`
  const addItem = useCart((s) => s.addItem)
  const toggle = useWishlist((s) => s.toggle)
  const saved = useWishlist((s) => s.ids.includes(product.id))
  const wished = useHydrated() && saved
  const { t, rtl } = useLang()
  const { toast } = useToast()
  const image = primaryImage(product)
  const price = fromPrice(product)
  const src = image ? publicImageUrl(image.storagePath) : ''
  const variant = product.variants.length === 1 ? product.variants[0] : null
  const purities = [...new Set(product.variants.map(variant => variant.metalPurity === 'silver'
    ? (rtl ? 'چاندی' : 'Silver')
    : variant.metalPurity.toUpperCase()))]

  const inCart = useCart((s) => s.items.find((item) => item.variantId === variant?.id)?.quantity ?? 0)
  const canAdd = !filterPurity && variant && variant.stock > inCart

  function add() {
    if (!variant || !canAdd) return
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      variantId: variant.id,
      price: variant.price,
      image: src,
      metalPurity: variant.metalPurity,
      size: variant.size ?? undefined,
    })
    toast({ title: t('product.added'), description: product.name })
  }

  return (
    <article
      className={cn(
        'group surface-card relative flex min-w-0 flex-col rounded-xl transition-colors hover:border-primary/60',
        className,
      )}
    >
      <Link href={detailHref} className="flex flex-1 flex-col rounded-xl">
        <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-t-xl bg-card">
          {src ? (
            <Image
              src={src}
              alt={image?.altText ?? product.name}
              fill
              preload={preload}
              sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
            />
          ) : (
            <IconRing className="h-12 w-12 text-muted-foreground" />
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-3 md:p-4">
          <h3 className="break-words font-headline text-base leading-snug md:text-xl">{product.name}</h3>
          <p className="text-xs text-muted-foreground">
            {purities.join(' · ') || product.metalType}
          </p>
          {product.variants.length > 0 && !product.variants.some(v => v.stock > 0) && (
            <span className="text-sm text-muted-foreground">{rtl ? 'دستیاب نہیں' : 'Out of stock'}</span>
          )}
          <div className="mt-auto pt-1">
            {price == null ? (
              t('product.enquire')
            ) : (
              <Price amount={price} from={!variant} className="text-sm md:text-base" />
            )}
          </div>
          {!canAdd && (
            <span className="mt-1 flex min-h-11 items-center justify-center rounded-lg border border-primary/40 text-sm text-primary group-hover:bg-primary/10">
              {t('product.details')}
            </span>
          )}
        </div>
      </Link>
      <button
        type="button"
        onClick={() => toggle(product.id)}
        aria-label={`${wished ? (rtl ? 'پسندیدہ فہرست سے ہٹائیں' : 'Remove from wishlist') : t('product.save')} · ${product.name}`}
        aria-pressed={wished}
        className="absolute end-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-background/80 text-foreground hover:text-primary"
      >
        <IconHeart className={cn('h-5 w-5', wished && 'fill-primary text-primary')} />
      </button>
      {canAdd && (
        <button
          type="button"
          onClick={add}
          aria-label={`${t('product.addToCart')} · ${product.name}`}
          className="mx-3 mb-3 flex min-h-11 items-center justify-center gap-1 rounded-lg border border-primary/40 text-sm text-primary hover:bg-primary/10 md:mx-4 md:mb-4"
        >
          <IconCart className="h-4 w-4" /> {t('product.addToCart')}
        </button>
      )}
    </article>
  )
}
