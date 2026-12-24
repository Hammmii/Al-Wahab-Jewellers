import Link from 'next/link'
import { cn } from '@/lib/utils'

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-primary">
      <svg viewBox="0 0 100 100" style={{ direction: "ltr" }} className={cn('h-8 w-8 shrink-0', compact && 'max-[359px]:hidden')} fill="none" aria-hidden="true">
        <path d="M50,2.5 L78.5,21.5 L97.5,50 L78.5,78.5 L50,97.5 L21.5,78.5 L2.5,50 L21.5,21.5 Z" stroke="currentColor" strokeWidth="2.5" />
        <path d="M50,2.5 L50,97.5 M2.5,50 L97.5,50" stroke="currentColor" strokeWidth="1.25" opacity="0.5" />
        <text x="50" y="60" textAnchor="middle" fontFamily="var(--font-display), serif" fontSize="34" fill="currentColor">AW</text>
      </svg>
      <span lang="en" className={cn("font-headline text-lg font-semibold tracking-tight sm:text-xl", compact && "[.lang-ur_&]:hidden md:[.lang-ur_&]:inline")}>Al-Wahab</span>
      <span lang="ur" className={cn('font-urdu text-gold-shimmer text-xl', compact && 'hidden md:inline-block [.lang-ur_&]:inline-block')}>الوہاب جیولرز</span>
    </Link>
  )
}
