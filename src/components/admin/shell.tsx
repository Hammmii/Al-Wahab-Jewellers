'use client'

import { useState, type ComponentType } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { LayoutDashboard, ShoppingBag, Mail, ChartNoAxesCombined, Menu, Store, LogOut } from 'lucide-react'
import { IconRing, IconGift } from '@/components/icons'
import { LanguageToggle } from '@/components/i18n/language-toggle'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useLang } from '@/lib/i18n/language-context'
import type { TKey } from '@/lib/i18n/translations'

/** Serializable icon key (safe to pass across the server→client boundary). */
export type AdminIconKey = 'dashboard' | 'products' | 'orders' | 'gift' | 'messages' | 'rates'

const ICONS: Record<AdminIconKey, ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  products: IconRing,
  orders: ShoppingBag,
  gift: IconGift,
  messages: Mail,
  rates: ChartNoAxesCombined,
}

interface NavItem {
  href: string
  labelKey: TKey
  iconKey: AdminIconKey
}

export function AdminShell({
  nav,
  email,
  children,
}: {
  nav: NavItem[]
  email: string
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { t, rtl } = useLang()

  const signOut = async () => {
    const supabase = createClient()
    if (supabase) await supabase.auth.signOut()
    router.push('/admin/login')
  }

  const SidebarContent = (
    <>
      <div className="flex min-h-16 items-center border-b border-border px-6">
        <Link href="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-2">
          <span className="font-headline text-lg font-semibold text-primary">Al-Wahab</span>
          <span className="text-xs text-muted-foreground">{t('admin.portal')}</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {nav.map(({ href, labelKey, iconKey }) => {
          const Icon = ICONS[iconKey]
          const active = pathname === href || (href !== '/admin' && pathname.startsWith(href + '/'))
          return (
            <Link
              key={href}
              aria-current={pathname === href ? 'page' : active ? 'location' : undefined}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              <Icon className="h-5 w-5" />
              {t(labelKey)}
            </Link>
          )
        })}
      </nav>
      <div className="border-t border-border p-3">
        <div className="px-3 pb-3"><LanguageToggle expanded /></div>
        <Link href="/" className="flex min-h-11 items-center gap-3 px-3 text-sm hover:text-primary">
          <Store size={18} /> {t('admin.backToStore')}
        </Link>
        <p dir="ltr" className="truncate px-3 pb-2 text-xs text-muted-foreground">{email}</p>
        <button
          type="button"
          onClick={signOut}
          className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-start text-sm text-foreground transition-colors hover:bg-destructive/10"
        >
          <LogOut size={18} /> {t('admin.signOut')}
        </button>
      </div>
    </>
  )

  return (
    <div className="min-h-screen bg-muted/30 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-e border-border bg-background lg:flex">
        {SidebarContent}
      </aside>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background px-4 lg:hidden">
        <Link href="/admin" className="font-headline text-lg text-primary">Al-Wahab · {t('admin.portal')}</Link>
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger className="flex h-11 items-center gap-2 text-sm">
            <Menu size={20} /> {t('admin.menu')}
          </SheetTrigger>
          <SheetContent side={rtl ? 'left' : 'right'} closeLabel={rtl ? 'بند کریں' : 'Close'} aria-describedby={undefined}
            className="flex h-dvh w-[min(20rem,92vw)] flex-col gap-0 overflow-y-auto p-0">
            <SheetTitle className="sr-only">{t('admin.menu')}</SheetTitle>
            {SidebarContent}
          </SheetContent>
        </Sheet>
      </div>
      <div className="mx-auto min-w-0 w-full max-w-screen-2xl p-4 sm:p-6 xl:p-8">{children}</div>
    </div>
  )
}
