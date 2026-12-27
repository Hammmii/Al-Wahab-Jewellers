'use client'

import { SectionHeading } from '@/components/common'
import { useT } from '@/lib/i18n/language-context'

export function FeaturedHeading() {
  const t = useT()
  return <SectionHeading title={t('section.featured')} />
}
