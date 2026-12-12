'use client'

import { ConfirmClear } from '@/components/common/confirm-clear'
import { CatalogueUnavailable } from '@/components/collections/collections-copy'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { EmptyState, Price, Section } from '@/components/common'
import { useWishlist } from '@/lib/stores/cart-wishlist-stores'
import { useHydrated } from '@/lib/stores/use-hydrated'
import { IconHeart } from '@/components/icons'
import { useLang } from '@/lib/i18n/language-context'

type Piece = {
  id: string
  name: string
  slug: string
  image: string | null
  price: number | null
  multiple: boolean
}

export function SavedPieces({ catalogue, unavailable }: { catalogue: Piece[]; unavailable: boolean }) {
  const hydrated = useHydrated()
  const { t } = useLang()
  const ids = useWishlist((s) => s.ids)
  const remove = useWishlist((s) => s.remove)
  const clear = useWishlist((s) => s.clear)
  const pieces = new Map(catalogue.map((piece) => [piece.id, piece]))

  return (
    <Section spacing="tight">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-headline text-3xl text-foreground md:text-4xl">
            {t('wishlist.title')}
          </h1>
          {hydrated && !unavailable && ids.length > 0 && (
            <ConfirmClear label={t('wishlist.clearAll')} onClear={clear} />
          )}
        </div>
        {!hydrated ? (
          <div className="mt-6 h-32 animate-pulse rounded-xl bg-card" aria-busy="true" />
        ) : ids.length === 0 ? (
          <EmptyState
            icon={<IconHeart className="h-10 w-10" />}
            title={t('wishlist.empty')}
            description={t('wishlist.emptyDesc')}
            action={
              <Button asChild>
                <Link href="/collections">{t('cta.browseCollection')}</Link>
              </Button>
            }
          />
        ) : unavailable ? <CatalogueUnavailable /> : (
          <>
            <p className="mt-3 text-muted-foreground" aria-live="polite">
              {ids.length} {ids.length === 1 ? t('wishlist.count') : t('wishlist.countPlural')}
            </p>
            <ul className="mt-6 divide-y divide-border border-y border-border">
              {ids.map((id) => {
                const piece = pieces.get(id)
                return (
                  <li key={id} className="flex flex-wrap items-center gap-3 py-4">
                    {piece ? (
                      <Link href={`/collections/${piece.slug}`} className="group flex min-w-0 flex-auto basis-52 items-center gap-4">
                        {piece.image && (
                          <Image src={piece.image} alt="" width={96} height={96} sizes="96px"
                            className="h-20 w-20 shrink-0 rounded-lg object-cover sm:h-24 sm:w-24" />
                        )}
                        <span className="min-w-0">
                          <span className="mb-1 block break-words font-headline text-lg group-hover:text-primary">{piece.name}</span>
                          {piece.price != null ? <Price amount={piece.price} from={piece.multiple} /> : t('product.enquire')}
                        </span>
                      </Link>
                    ) : (
                      <span className="flex-auto text-muted-foreground">{t('product.notFound')}</span>
                    )}
                    <Button variant="ghost" onClick={() => remove(id)}
                      aria-label={`${t('cart.remove')} ${piece?.name ?? t('product.notFound')}`}
                      className="ms-auto text-muted-foreground hover:text-destructive">
                      {t('cart.remove')}
                    </Button>
                  </li>
                )
              })}
            </ul>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/collections">{t('cta.continueShopping')}</Link>
            </Button>
          </>
        )}
      </div>
    </Section>
  )
}
