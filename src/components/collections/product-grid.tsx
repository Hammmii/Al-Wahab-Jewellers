'use client'

import { useState } from 'react'
import { fromPrice, type Product } from '@/lib/domain'
import { ProductCard } from '@/components/products/ProductCard'
import { useLang } from '@/lib/i18n/language-context'

export function ProductGrid({ products }: { products: Product[] }) {
  const { rtl } = useLang()
  const [sort, setSort] = useState('new')
  const [available, setAvailable] = useState(false)
  const visible = products.filter((p) => !available || p.variants.some((v) => v.stock > 0))
  if (sort !== 'new') {
    visible.sort((a, b) => {
      const left = fromPrice(a)
      const right = fromPrice(b)
      if (left == null || right == null) return Number(left == null) - Number(right == null)
      return sort === 'low' ? left - right : right - left
    })
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={available}
            onChange={(e) => setAvailable(e.target.checked)}
            className="h-5 w-5 accent-primary"
          />
          {rtl ? 'صرف دستیاب زیورات' : 'In stock only'}
        </label>
        <select
          aria-label={rtl ? 'ترتیب' : 'Sort pieces'}
          className="h-11 max-w-full rounded-lg border border-input bg-card px-3 text-sm"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="new">{rtl ? 'تازہ ترین' : 'Newest first'}</option>
          <option value="low">{rtl ? 'کم سے زیادہ قیمت' : 'Price, low to high'}</option>
          <option value="high">{rtl ? 'زیادہ سے کم قیمت' : 'Price, high to low'}</option>
        </select>
      </div>
      {!visible.length && (
        <p role="status" className="py-8 text-center">
          {rtl ? 'اس وقت کوئی زیور دستیاب نہیں' : 'No pieces in stock. Clear the filter to see all designs.'}
        </p>
      )}
      <div
        className={`grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 ${visible.length > 3 ? 'lg:grid-cols-4' : 'mx-auto max-w-5xl'}`}
      >
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </>
  )
}
