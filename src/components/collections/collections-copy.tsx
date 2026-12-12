'use client'

import { useRouter } from 'next/navigation'
import { ShopContact } from '@/components/common/shop-contact'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/common'
import { useT } from '@/lib/i18n/language-context'
import { useLang } from '@/lib/i18n/language-context'
import { cn } from '@/lib/utils'
import { IconRing } from '@/components/icons'
import type { Category } from '@/lib/domain'

const CAT_UR: Record<string, string> = {
  rings: 'انگوٹھیاں',
  necklaces: 'ہار',
  bracelets: 'چوڑیاں',
  earrings: 'کان کی بالیاں',
}

export function CollectionsHeading() {
  const t = useT()
  return (
    <div className="text-center">
      <h1 className="font-headline text-4xl md:text-5xl">{t('collections.title')}</h1>
      <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">{t('collections.subtitle')}</p>
    </div>
  )
}

export function CollectionsEmpty({ searchQuery }: { searchQuery?: string }) {
  const t = useT()
  return (
    <EmptyState
      className="py-8"
      icon={<IconRing className="h-10 w-10" />}
      title={searchQuery ? t('collections.noSearchResults') : t('collections.empty')}
      description={searchQuery ? t('collections.noSearchResultsDesc') : t('collections.emptyDesc')}
      action={
        <Button asChild>
          <Link href={searchQuery ? '/collections' : '/custom-design'}>
            {searchQuery ? t('nav.collections') : t('cta.startCustom')}
          </Link>
        </Button>
      }
    />
  )
}

export function SearchResultsHeading({ query, count }: { query: string; count: number }) {
  const { t, rtl } = useLang()
  return (
    <div className="mt-6 text-center [overflow-wrap:anywhere]">
      <p className="text-sm text-muted-foreground">
        {t('collections.searchResults')} <span className="font-medium text-foreground">&ldquo;{query}&rdquo;</span>
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {rtl ? `نتائج ${count}` : `${count} ${count === 1 ? 'piece' : 'pieces'} found`}
      </p>
    </div>
  )
}

/** Category filter tabs (client, translated). */
export function CategoryTabs({
  categories,
  active,
}: {
  categories: Category[]
  active: string
}) {
  const { lang } = useLang()
  const tabs = [{ name: lang === 'ur' ? 'تمام' : 'All', slug: 'all' }, ...categories.map((c) => ({
    name: lang === 'ur' ? (CAT_UR[c.slug] ?? c.name) : c.name,
    slug: c.slug,
  }))]
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-1 sm:gap-2">
      {tabs.map((tab) => {
        const isActive = active === tab.slug
        return (
          <Link
            key={tab.slug}
            aria-current={isActive ? 'page' : undefined}
            href={tab.slug === 'all' ? '/collections' : `/collections?category=${tab.slug}`}
            className={cn(
              'inline-flex min-h-11 items-center rounded-full border px-2.5 py-2 text-sm sm:px-4 font-medium transition-colors',
              isActive
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border text-muted-foreground hover:border-primary/40 hover:text-primary',
            )}
          >
            {tab.name}
          </Link>
        )
      })}
    </div>
  )
}

export function CatalogueUnavailable() {
  const { rtl } = useLang()
  const router = useRouter()
  return (
    <div className="surface-card mx-auto max-w-xl rounded-xl px-4 py-8 text-center">
      <h2 className="font-headline text-2xl">{rtl ? 'زیورات کی فہرست دستیاب نہیں' : 'The catalogue is temporarily unavailable'}</h2>
      <p className="my-5 text-muted-foreground">
        {rtl ? 'تازہ قیمتوں اور دستیابی کے لیے دکان سے رابطہ کریں۔' : 'Contact our Multan shop for current designs, prices and availability.'}
      </p>
      <ShopContact />
      <Button className="mt-3" variant="link" onClick={() => router.refresh()}>{rtl ? 'دوبارہ کوشش کریں' : 'Try again'}</Button>
    </div>
  )
}
