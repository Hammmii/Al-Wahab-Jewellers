'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Section, SectionHeading } from '@/components/common'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal'
import GoldRateDisplay from '@/components/GoldRateDisplay'
import { useLang, useT } from '@/lib/i18n/language-context'

const STEPS = [
  { n: '01', titleKey: 'custom.s1Title' as const, bodyKey: 'custom.s1Body' as const },
  { n: '02', titleKey: 'custom.s2Title' as const, bodyKey: 'custom.s2Body' as const },
  { n: '03', titleKey: 'custom.s3Title' as const, bodyKey: 'custom.s3Body' as const },
  { n: '04', titleKey: 'custom.s4Title' as const, bodyKey: 'custom.s4Body' as const },
  { n: '05', titleKey: 'custom.s5Title' as const, bodyKey: 'custom.s5Body' as const },
]

export function CustomBriefHeading() {
  const { t, rtl } = useLang()
  return <SectionHeading eyebrow="" title={t('custom.briefTitle')} subtitle={rtl ? 'چار مراحل میں اپنی پسند بتائیں۔' : 'Share your preferences in four steps.'} />
}

export function CustomHero() {
  const t = useT()
  return (
    <section className="relative isolate overflow-hidden border-b border-border py-12 md:py-20">
      <Image src="/showcase.jpg" alt="" priority fill sizes="100vw" className="-z-20 object-cover object-center" />
      <div className="absolute inset-0 -z-10 bg-background/75 md:bg-gradient-to-r md:from-background md:via-background/80 md:to-background/25 rtl:md:bg-gradient-to-l" />
      <div className="container">
        <Reveal y={16}>
          <span className="text-xs font-medium uppercase tracking-luxury text-primary/80">{t('nav.customDesign')}</span>
        </Reveal>
        <Reveal y={20} delay={0.06}>
          <h1 className="mt-4 max-w-2xl text-balance font-headline text-3xl text-foreground md:text-5xl lg:text-6xl">{t('custom.heroTitle')}</h1>
        </Reveal>
        <Reveal delay={0.16}>
          <a
            href="#brief"
            className="mt-7 inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t('custom.begin')}
          </a>
        </Reveal>
      </div>
    </section>
  )
}

export function CustomProcess() {
  const t = useT()
  return (
    <Section>
      <SectionHeading eyebrow={t('custom.processEyebrow')} title={t('custom.processTitle')} subtitle={t('custom.processSub')} />
      <Stagger className="mt-12 grid gap-5 md:grid-cols-3 xl:grid-cols-5">
        {STEPS.map((s) => (
          <StaggerItem key={s.n}>
            <div className="surface-card lift h-full rounded-xl p-6">
              <span className="font-headline text-3xl text-primary/70">{s.n}</span>
              <h3 className="mt-3 font-medium text-foreground">{t(s.titleKey)}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t(s.bodyKey)}</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

export function CustomPricing() {
  const t = useT()
  return (
    <Section className="bg-card/30">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <Reveal>
          <SectionHeading align="left" className="text-start" eyebrow={t('custom.priceEyebrow')} title={t('custom.priceTitle')} />
          <p className="mt-5 leading-relaxed text-muted-foreground">{t('custom.priceBody')}</p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="surface-card rounded-xl p-4 md:p-6">
            <GoldRateDisplay variant="default" />
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

export function CustomFaq() {
  const t = useT()
  const faqs = [
    { qKey: 'custom.q1' as const, aKey: 'custom.a1' as const },
    { qKey: 'custom.q2' as const, aKey: 'custom.a2' as const },
    { qKey: 'custom.q4' as const, aKey: 'custom.a4' as const },
  ]
  return (
    <Section className="bg-card/30">
      <div className="mx-auto max-w-3xl">
        <SectionHeading eyebrow={t('custom.faqEyebrow')} title={t('custom.faqTitle')} />
        <div className="mt-10 space-y-3">
          {faqs.map((item) => (
            <details key={item.qKey} className="surface-card group rounded-xl p-5">
              <summary className="flex cursor-pointer items-center justify-between font-medium text-foreground">
                {t(item.qKey)}
                <span className="text-primary transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t(item.aKey)}</p>
            </details>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-muted-foreground">
          {t('custom.faqConsult')}{' '}
          <Link href="/contact" className="link-underline text-primary">{t('custom.faqConsultCta')}</Link>
        </p>
      </div>
    </Section>
  )
}
