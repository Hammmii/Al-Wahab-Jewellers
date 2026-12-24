'use client'

import { useLang } from '@/lib/i18n/language-context'
import { cn } from '@/lib/utils'

export function LanguageToggle({ className, expanded = false }: { className?: string; expanded?: boolean }) {
  const { lang, setLang, toggle, rtl } = useLang()

  return (
    <>
      {!expanded && (
        <button
          type="button"
          aria-label={rtl ? 'انگریزی منتخب کریں' : 'Switch to Urdu'}
          onClick={toggle}
          className="h-11 min-w-11 rounded-lg font-urduBody text-primary hover:bg-secondary sm:hidden"
        >
          <span lang={rtl ? 'en' : 'ur'}>{rtl ? 'EN' : 'اردو'}</span>
        </button>
      )}
      <div
        className={cn(
          'items-center rounded-full border border-border bg-card/60 p-0.5 text-sm font-medium',
          expanded ? 'inline-flex' : 'hidden sm:inline-flex',
          className,
        )}
        role="group"
        aria-label={rtl ? 'زبان' : 'Language'}
      >
        {(['en', 'ur'] as const).map((locale) => (
          <button
            key={locale}
            type="button"
            lang={locale}
            onClick={() => setLang(locale)}
            aria-pressed={lang === locale}
            className={cn(
              'h-9 min-w-11 rounded-full px-2 transition-colors',
              locale === 'ur' ? 'font-urduBody text-base' : 'font-body',
              lang === locale ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {locale === 'en' ? 'EN' : 'اردو'}
          </button>
        ))}
      </div>
    </>
  )
}
