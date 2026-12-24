import Link from 'next/link'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import { getAdminUser } from '@/lib/auth/admin'
import { getLangFromCookie } from '@/lib/i18n/lang-cookie'
import { translations } from '@/lib/i18n/translations'
import { Button } from '@/components/ui/button'
import { WhatsAppLink } from '@/components/admin/whatsapp-link'
import { createAdminClient } from '@/lib/supabase/admin'
import { formatDate, phoneE164 } from '@/lib/format'
import { MessagesEmpty } from '@/components/admin/admin-copy'

interface MessageRow {
  id: string
  name: string
  email: string
  phone: string | null
  message: string
  status: string
  created_at: string
}

const PAGE_SIZE = 20

export default async function AdminMessagesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  if (!(await getAdminUser())?.isAdmin) return notFound()
  const lang = await getLangFromCookie()
  const page = z.coerce.number().int().min(1).max(100000).catch(1).parse((await searchParams).page)
  const start = (page - 1) * PAGE_SIZE
  const supabase = createAdminClient()
  const result = await supabase
    ?.from('contact_submissions')
    .select('id, name, email, phone, message, status, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .order('id')
    .range(start, start + PAGE_SIZE - 1)
  const rows: MessageRow[] | null = result?.data ?? null
  const count = result?.count

  return (
    <div>
      <h1 className="font-headline text-3xl">
        {translations['admin.messages'][lang]}
        {count != null && <span className="ms-3 text-xl text-muted-foreground">{count}</span>}
      </h1>
      {!rows || result?.error ? (
        <p role="alert" className="mt-6">{lang === 'ur' ? 'ریکارڈ لوڈ نہیں ہو سکے۔ دوبارہ کوشش کریں۔' : 'Could not load records. Please refresh to try again.'}</p>
      ) : (
        <>
          {!rows.length && page === 1 && <MessagesEmpty />}
          <ul className="mt-6 space-y-4">
            {rows.map((row) => (
              <li key={row.id} className="surface-card grid gap-4 rounded-xl p-4 [overflow-wrap:anywhere] sm:p-5 md:grid-cols-[minmax(12rem,30%)_1fr] md:gap-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-primary/10 px-2 py-1 capitalize text-primary">{row.status}</span>
                    <time className="text-muted-foreground" dateTime={row.created_at}>{formatDate(row.created_at)}</time>
                  </div>
                  <h2 dir="auto" className="mt-3 text-lg font-medium">{row.name}</h2>
                  {row.phone && <a className="block w-fit py-2 text-primary hover:underline" dir="ltr" href={'tel:' + phoneE164(row.phone)}>{row.phone}</a>}
                  {row.phone && <WhatsAppLink phone={row.phone} />}
                  {row.email && <a className="block w-fit max-w-full py-1 text-sm text-primary hover:underline" dir="ltr" href={'mailto:' + row.email}>{row.email}</a>}
                </div>
                <div className="min-w-0 border-t border-border pt-4 md:border-s md:border-t-0 md:ps-6 md:pt-0">
                  <p className="whitespace-pre-wrap leading-relaxed" dir="auto">{row.message}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            {page > 1 && <Button asChild variant="outline"><Link href={'?page=' + (page - 1)}>{lang === 'ur' ? 'پچھلا' : 'Previous'}</Link></Button>}
            {count != null && start + rows.length < count && <Button asChild variant="outline"><Link href={'?page=' + (page + 1)}>{lang === 'ur' ? 'اگلا' : 'Next'}</Link></Button>}
          </div>
        </>
      )}
    </div>
  )
}
