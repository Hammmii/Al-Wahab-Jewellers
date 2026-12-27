'use client'

import Link from 'next/link'
import GoldRateDisplay from '@/components/GoldRateDisplay'
import { useT } from '@/lib/i18n/language-context'
import { IconRing, IconNecklace, IconBracelet, IconEarring } from '@/components/icons'

const categories = [
  ['rings', IconRing],
  ['necklaces', IconNecklace],
  ['bracelets', IconBracelet],
  ['earrings', IconEarring],
] as const

export function HeroActions() {
  const t = useT()
  return (
    <>
      <nav aria-label={t('section.categories')} className="border-b border-border bg-card">
        <div className="container grid grid-cols-2 py-3 md:grid-cols-4 md:py-6">
          {categories.map(([slug, Icon]) => (
            <Link
              key={slug}
              href={`/collections?category=${slug}`}
              className="group flex items-center justify-center gap-2 rounded-lg py-4 transition-colors hover:bg-primary/10 md:gap-4"
            >
              <Icon className="h-7 w-7 text-primary transition-transform duration-300 motion-safe:group-hover:-translate-y-1 md:h-10 md:w-10" />
              <span className="text-start">
                <span className="block font-headline text-base group-hover:text-primary lg:text-2xl">
                  {t(`cat.${slug}`)}
                </span>
                <span className="hidden text-sm text-muted-foreground lg:block">{t(`cat.${slug}Desc`)}</span>
              </span>
            </Link>
          ))}
        </div>
      </nav>
      <GoldRateDisplay variant="hero" />
    </>
  )
}
