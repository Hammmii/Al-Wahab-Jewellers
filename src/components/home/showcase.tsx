'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n/language-context'

export function Showcase() {
  const t = useT()
  return (
    <section className="relative isolate border-y border-border">
      <Image src="/Necklace.jpg" alt="" fill sizes="100vw" className="-z-20 object-cover object-[70%_60%]" />
      <div className="absolute inset-0 -z-10 bg-background/75 md:bg-gradient-to-r md:from-background md:to-transparent md:bg-transparent rtl:md:bg-gradient-to-l" />
      <div className="container py-16 md:py-28">
        <h2 className="max-w-lg font-headline text-3xl leading-tight md:text-5xl">{t('custom.heroTitle')}</h2>
        <div className="mt-8 flex flex-wrap gap-4">
          <Button asChild>
            <Link href="/custom-design">{t('cta.startCustom')}</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
