'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useLang } from '@/lib/i18n/language-context'
import { IconSearch } from '@/components/icons'

const categories = ['rings', 'necklaces', 'bracelets', 'earrings'] as const

export function SearchInput() {
  const router = useRouter()
  const { t, rtl } = useLang()
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="hover:text-primary [&_svg]:size-6" aria-label={t('nav.search')}>
          <IconSearch />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="top"
        data-lenis-prevent=""
        closeLabel={rtl ? 'بند کریں' : 'Close'}
        aria-describedby={undefined}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          inputRef.current?.focus()
          inputRef.current?.select()
        }}
        className="max-h-dvh overflow-y-auto overscroll-contain px-4 pb-8 pt-4"
      >
        <div className="mx-auto max-w-2xl">
          <SheetTitle className="pe-12 font-headline text-2xl">{t('nav.search')}</SheetTitle>
          <form
            role="search"
            className="mt-5 flex items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              const term = value.trim()
              if (!term) return
              setOpen(false)
              router.push('/collections?search=' + encodeURIComponent(term))
            }}
          >
            <Input
              ref={inputRef}
              type="search"
              enterKeyHint="search"
              dir="auto"
              maxLength={150}
              name="search"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder={t('nav.searchPlaceholder')}
              className="h-12 min-w-0 bg-card"
              aria-label={t('nav.search')}
            />
            <Button type="submit" className="h-12 px-4" disabled={!value.trim()}>
              {t('nav.search')}
            </Button>
          </form>
          <div className="mt-5 flex flex-wrap gap-2">
            {categories.map((category) => (
              <Link
                key={category}
                href={'/collections?category=' + category}
                onClick={() => { setOpen(false); setValue('') }}
                className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm hover:border-primary hover:text-primary"
              >
                {t(`cat.${category}`)}
              </Link>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
