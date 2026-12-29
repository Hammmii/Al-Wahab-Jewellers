'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useLang } from '@/lib/i18n/language-context'
import { Button } from '@/components/ui/button'
import { IconArrowRight } from '@/components/icons'

export function Hero() {
  const { rtl, t } = useLang()
  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <div className="absolute inset-x-0 top-0 -z-10 h-[clamp(15rem,69vw,22rem)] md:inset-y-0 md:start-auto md:h-full md:w-[63%]">
        <Image
          src="/Ring2.jpg"
          alt={rtl ? 'نگینوں والی سونے کی انگوٹھی' : 'Gold ring with a cluster of faceted stones'}
          fill
          preload
          sizes="(min-width: 768px) 63vw, 100vw"
          className="hero-jewel object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 via-50% md:bg-gradient-to-r md:via-background/20 rtl:md:bg-gradient-to-l" />
      </div>
      <div className="container hero-copy flex flex-col items-center pb-9 pt-[clamp(12rem,58vw,18rem)] text-center md:min-h-[clamp(30rem,65svh,46rem)] md:ps-[7%] md:items-start md:justify-center md:py-16 md:text-start">
        <p className="flex items-center gap-3 text-xs rtl:text-base font-medium uppercase tracking-[0.18em] text-primary rtl:tracking-normal">
          <span className="h-px w-9 bg-primary/70" />
          {t('trust.location')}
        </p>
        <h1 className="mt-4 font-headline text-[clamp(2.4rem,9vw,4rem)] leading-[1.06] tracking-tight md:text-[clamp(4rem,6.7vw,7rem)] rtl:tracking-normal rtl:leading-[1.65] rtl:pb-0">
          {rtl ? (
            'الوہاب جیولرز'
          ) : (
            <>
              Al-Wahab
              <br />
              Jewellers
            </>
          )}
        </h1>
        <p className="mt-5 max-w-sm text-base leading-relaxed text-foreground/80 md:max-w-[38%] md:text-lg">
          {t('home.intro')}
        </p>
        <div className="mt-7 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row md:flex-col lg:flex-row">
          <Button asChild size="lg" className="px-5">
            <Link href="/collections">
              {t('cta.explore')} <IconArrowRight className="rtl:rotate-180" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="border-primary/50 bg-background/50 px-5">
            <Link href="/custom-design">{t('cta.bespoke')}</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
