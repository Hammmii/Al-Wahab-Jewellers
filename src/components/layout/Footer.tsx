'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Container } from '@/components/common'
import { IconLocation } from '@/components/icons'
import { useT } from '@/lib/i18n/language-context'
import { siteConfig } from '@/lib/site'
import { phoneE164, formatPhoneDisplay } from '@/lib/format'
import { navLinks } from './navigation'
import { Brand } from './brand'

export function Footer() {
  const t = useT()
  const pathname = usePathname()
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return null

  return (
    <footer className="border-t border-border bg-card/40">
      <Container className="py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {/* Brand */}
          <div className="md:col-span-2 lg:col-span-1">
            <Brand />
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              {t('footer.tagline')}
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-headline text-sm uppercase tracking-luxury text-primary/80">{t('footer.explore')}</h3>
            <ul className="mt-2 grid grid-cols-2 gap-x-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-primary">
                    {t(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Visit */}
          <div>
            <h3 className="font-headline text-sm uppercase tracking-luxury text-primary/80">{t('footer.visit')}</h3>
            <div className="mt-4 flex items-start gap-3 text-sm text-muted-foreground">
              <IconLocation className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p>{t('trust.location')}</p>
                <div className="mt-2 space-y-1">
                  {siteConfig.contacts.map((contact) => (
                    <p key={contact.phone} className="flex flex-wrap items-center justify-between gap-x-3">
                      <span className="text-muted-foreground">{contact.name}</span>
                      <a href={`tel:${phoneE164(contact.phone)}`} dir="ltr" className="inline-flex min-h-11 items-center text-primary hover:underline">
                        {formatPhoneDisplay(contact.phone)}
                      </a>
                    </p>
                  ))}
                </div>
              </div>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              {t('footer.enquire')}{' '}
              <Link href="/contact" className="underline hover:text-primary">{t('nav.contact')}</Link>
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center gap-2 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Al-Wahab Jewellers. {t('footer.rights')}</p>
          <Link href="/admin/login" className="text-muted-foreground underline-offset-2 hover:text-primary hover:underline">
            {t('admin.portal')}
          </Link>
        </div>
      </Container>
    </footer>
  )
}
