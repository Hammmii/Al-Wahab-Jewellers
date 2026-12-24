'use client'

import { useId } from 'react'
import { useSearchParams } from 'next/navigation'
import { SlidersHorizontal } from 'lucide-react'
import { KARATS } from '@/lib/gold-rates'
import { fromPrice, type Product } from '@/lib/domain'
import { ProductCard } from '@/components/products/ProductCard'
import { useLang } from '@/lib/i18n/language-context'

export function ProductGrid({ products }: { products: Product[] }) {
  const { rtl } = useLang()
  const controlsId = useId()
  const params = useSearchParams()
  const sort = params.get('sort')
  const available = params.get('stock') === '1'
  const canFilterStock = products.some(product => product.variants.some(variant => variant.stock > 0))
  const availablePurities = new Set(products.flatMap(product => product.variants.map(variant => variant.metalPurity)))
  const purities = [...KARATS, 'silver' as const].filter(value => availablePurities.has(value))
  const purity = purities.find(value => value === params.get('purity'))
  const filtered = products.filter(product => {
    if (!available && !purity) return true
    return product.variants.some(variant => (!available || variant.stock > 0) && (!purity || variant.metalPurity === purity))
  })
  const matches = purity
    ? filtered.map(product => ({ ...product, variants: product.variants.filter(variant => variant.metalPurity === purity) }))
    : filtered

  if (sort === 'low' || sort === 'high') {
    matches.sort((a, b) => {
      const left = fromPrice(a)
      const right = fromPrice(b)
      if (left == null || right == null) return Number(left == null) - Number(right == null)
      return sort === 'low' ? left - right : right - left
    })
  }

  function update(changes: Record<string, string | null>) {
    const url = new URL(window.location.href)
    for (const [name, value] of Object.entries(changes)) {
      if (value === null) url.searchParams.delete(name)
      else url.searchParams.set(name, value)
    }
    window.history.replaceState(null, '', url)
  }

  const control = 'min-h-11 min-w-0 rounded-lg border border-input bg-card px-2.5 text-sm sm:px-3'
  const reset = () => update({ purity: null, stock: null, sort: null })

  return (
    <>
      <section aria-label={rtl ? 'زیورات کی چھانٹی' : 'Filter jewellery'} className="mb-7 border-y border-border py-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
            <SlidersHorizontal className="size-4 text-primary" aria-hidden="true" />
            {rtl ? `${matches.length} زیورات` : `${matches.length} ${matches.length === 1 ? 'piece' : 'pieces'}`}
          </p>
          {(purity || available || sort === 'low' || sort === 'high') && (
            <button type="button" onClick={reset} className="inline-flex min-h-11 items-center text-sm text-primary underline-offset-4 hover:underline">
              {rtl ? 'فلٹر ہٹائیں' : 'Clear filters'}
            </button>
          )}
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-end">
            {(purities.length > 1 || purity) && (
              <label className="grid min-w-0 gap-1.5 text-sm">
                <span id={`${controlsId}-purity`}>{rtl ? 'خالص پن' : 'Purity'}</span>
                <select aria-labelledby={`${controlsId}-purity`} value={purity ?? ''} onChange={event => update({ purity: event.target.value || null })} className={control}>
                  <option value="">{rtl ? 'سب' : 'All purities'}</option>
                  {purities.map(value => (
                    <option key={value} value={value}>{value === 'silver' ? (rtl ? 'چاندی' : 'Silver') : value.toUpperCase()}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="grid min-w-0 gap-1.5 text-sm">
              <span id={`${controlsId}-sort`}>{rtl ? 'ترتیب' : 'Sort'}</span>
              <select aria-labelledby={`${controlsId}-sort`} value={sort === 'low' || sort === 'high' ? sort : ''} onChange={event => update({ sort: event.target.value || null })} className={control}>
                <option value="">{rtl ? 'تازہ ترین' : 'Newest first'}</option>
                <option value="low">{rtl ? 'کم سے زیادہ قیمت' : 'Price, low to high'}</option>
                <option value="high">{rtl ? 'زیادہ سے کم قیمت' : 'Price, high to low'}</option>
              </select>
            </label>
            {(canFilterStock || available) && (
              <label className="col-span-2 flex min-h-11 cursor-pointer items-center gap-2 text-sm sm:ms-2">
                <input type="checkbox" checked={available} onChange={event => update({ stock: event.target.checked ? '1' : null })} className="size-5 accent-primary" />
                {rtl ? 'صرف دستیاب زیورات' : 'In stock only'}
              </label>
            )}
          </div>
        </div>
      </section>
      {matches.length ? (
        <div className={`grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 ${matches.length > 3 ? 'lg:grid-cols-4' : 'mx-auto max-w-5xl'}`}>
          {matches.map((product, index) => <ProductCard key={product.id} product={product} filterPurity={purity} preload={index === 0} />)}
        </div>
      ) : (
        <div className="px-3 py-11 text-center">
          <h2 className="font-headline text-2xl">{rtl ? 'ان شرائط کے مطابق کوئی زیور نہیں ملا' : 'No pieces match these filters'}</h2>
        </div>
      )}
    </>
  )
}
