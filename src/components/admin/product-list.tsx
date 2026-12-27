'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { AdminProductRow } from '@/lib/data/admin-products'
import { formatPKR } from '@/lib/format'
import { useLang } from '@/lib/i18n/language-context'
import { ProductStatus } from './admin-copy'
import { DeleteProductButton } from './delete-product-button'

export function ProductList({ rows }: { rows: AdminProductRow[] }) {
  const { t, rtl } = useLang()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const term = search.trim().toLowerCase()
  const filtered = rows.filter((row) => {
    if (status === 'featured' && !row.isFeatured) return false
    if (status === 'active' && !row.isActive) return false
    if (status === 'hidden' && row.isActive) return false
    return [row.name, row.slug].some((value) => value.toLowerCase().includes(term))
  })

  return (
    <div className="mt-6">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input type="search" aria-label={t('nav.search')} placeholder={rtl ? 'نام یا سلگ سے تلاش کریں' : 'Search by name or slug'}
          className="h-11 min-w-0 flex-auto basis-52 sm:max-w-sm" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label={t('admin.colStatus')} className="h-11 rounded-md border border-input bg-background px-3 text-sm"
          value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">{rtl ? 'تمام مصنوعات' : 'All products'}</option>
          <option value="active">{t('admin.active')}</option>
          <option value="hidden">{t('admin.hidden')}</option>
          <option value="featured">{t('admin.featured')}</option>
        </select>
        <span role="status" className="text-sm tabular-nums text-muted-foreground">{filtered.length} / {rows.length}</span>
      </div>
      {!filtered.length ? (
        <div className="surface-card rounded-xl p-6 text-center">
          <p>{t('collections.noSearchResults')}</p>
          <Button variant="outline" className="mt-3" onClick={() => { setSearch(''); setStatus('all') }}>
            {rtl ? 'فلٹر ہٹائیں' : 'Clear filters'}
          </Button>
        </div>
      ) : (
        <ul className="surface-card divide-y divide-border rounded-xl">
          {filtered.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center gap-3 p-4 hover:bg-secondary/40">
              <Link href={`/admin/products/${row.id}`} className="flex min-w-0 flex-auto basis-60 items-center gap-3 hover:text-primary">
                {row.primaryImage && (
                  <Image src={row.primaryImage} alt="" width={64} height={64} sizes="64px"
                    className="h-16 w-16 shrink-0 rounded-lg border border-border object-cover" />
                )}
                <span className="min-w-0 break-words font-medium">
                  {row.name}
                  <span className="mt-1 block text-sm font-normal text-muted-foreground">
                    {row.fromPrice != null ? <>{t('admin.colPrice')} <bdi>{formatPKR(row.fromPrice)}</bdi></> : '—'}
                  </span>
                </span>
              </Link>
              <ProductStatus isActive={row.isActive} isFeatured={row.isFeatured} />
              <div className="ms-auto flex flex-wrap items-center gap-1">
                {row.isActive && <Button asChild variant="ghost" className="px-3">
                  <Link href={`/collections/${row.slug}`} target="_blank" rel="noopener noreferrer">{rtl ? 'دیکھیں' : 'View'}</Link>
                </Button>}
                <Button asChild variant="outline" className="px-3">
                  <Link href={`/admin/products/${row.id}`}>{t('admin.edit')}</Link>
                </Button>
                <DeleteProductButton id={row.id} slug={row.slug} name={row.name} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
