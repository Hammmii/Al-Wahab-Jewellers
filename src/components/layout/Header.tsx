'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { useCartCount, useWishlistCount } from '@/lib/stores/use-hydrated-safe'
import { useLang } from '@/lib/i18n/language-context'
import { LanguageToggle } from '@/components/i18n/language-toggle'
import { IconCart, IconHeart } from '@/components/icons'
import { SearchInput } from './search-input'
import { Brand } from './brand'
import { navLinks } from './navigation'

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null
  return (
    <span aria-hidden="true" className="absolute end-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
      {count > 99 ? '99+' : count}
    </span>
  )
}

export function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const cartCount = useCartCount()
  const wishlistCount = useWishlistCount()
  const { t, rtl } = useLang()
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return null
  const menu = rtl ? 'مینو' : 'Menu'
  const actions = [
    { href: '/wishlist', label: t('nav.wishlist'), Icon: IconHeart, count: wishlistCount },
    { href: '/cart', label: t('nav.cart'), Icon: IconCart, count: cartCount },
  ]

  const navigation = (mobile: boolean) => (
    <nav aria-label={menu} className={mobile ? 'flex flex-col gap-1' : 'hidden items-center gap-6 xl:flex'}>
      {navLinks.map(({ href, labelKey }) => {
        const active = pathname === href || (href !== '/' && pathname.startsWith(href + '/'))
        return (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? 'page' : active ? 'location' : undefined}
            onClick={() => setOpen(false)}
            className={cn(
              'font-medium transition-colors hover:text-primary',
              mobile
                ? 'rounded-md px-3 py-2.5 text-lg hover:bg-secondary'
                : 'flex h-16 items-center whitespace-nowrap border-b-2 text-sm rtl:text-base',
              mobile && active && 'bg-secondary',
              !mobile && (active ? 'border-primary' : 'border-transparent'),
              active ? 'text-primary' : 'text-foreground/85',
            )}
          >
            {t(labelKey)}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/95 backdrop-blur-md">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:start-3 focus:top-2 focus:z-10 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        {rtl ? 'مرکزی مواد پر جائیں' : 'Skip to content'}
      </a>
      <div className="container flex h-16 items-center justify-between gap-1">
        <Brand compact />
        {navigation(false)}
        <div className="flex items-center sm:gap-1">
          <LanguageToggle />
          <SearchInput />
          {actions.map(({ href, label, Icon, count }) => (
            <Button
              key={href}
              asChild
              variant="ghost"
              size="icon"
              className={cn('relative text-foreground hover:text-primary [&_svg]:size-6', href === '/wishlist' && 'hidden min-[430px]:inline-flex')}
            >
              <Link href={href} aria-label={count ? `${label} (${count})` : label} aria-current={pathname === href ? 'page' : undefined}>
                <Icon />
                <CountBadge count={count} />
              </Link>
            </Button>
          ))}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="xl:hidden [&_svg]:size-6" aria-label={rtl ? 'مینو کھولیں' : 'Open menu'}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden="true">
                  <path d="M4 6 H20 M4 12 H20 M4 18 H20" />
                </svg>
              </Button>
            </SheetTrigger>
            <SheetContent
              side={rtl ? 'left' : 'right'}
              closeLabel={rtl ? 'بند کریں' : 'Close'}
              aria-describedby={undefined}
              className="flex h-dvh w-[min(92vw,380px)] flex-col gap-0 border-border bg-card p-0"
            >
              <SheetTitle className="flex min-h-16 items-center border-b border-border px-6 font-headline text-xl text-primary">
                {menu}
              </SheetTitle>
              <div data-lenis-prevent="" className="flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                {navigation(true)}
                <div className="grid grid-cols-2 gap-2 border-t border-border pt-5">
                  {actions.map(({ href, label, Icon, count }) => (
                    <Button key={href} asChild variant="outline" className="relative px-2">
                      <Link href={href} onClick={() => setOpen(false)}>
                        <Icon /> {label}
                        {count > 0 && <span>({count})</span>}
                      </Link>
                    </Button>
                  ))}
                </div>
                <LanguageToggle className="mt-auto self-start" expanded />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
