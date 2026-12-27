import type { TKey } from '@/lib/i18n/translations'

export const navLinks: { href: string; labelKey: TKey }[] = [
  { href: '/', labelKey: 'nav.home' },
  { href: '/collections', labelKey: 'nav.collections' },
  { href: '/custom-design', labelKey: 'nav.customDesign' },
  { href: '/virtual-try-on', labelKey: 'nav.tryOn' },
  { href: '/about', labelKey: 'nav.about' },
  { href: '/contact', labelKey: 'nav.contact' },
]
