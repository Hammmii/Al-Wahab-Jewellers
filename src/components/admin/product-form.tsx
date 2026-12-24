'use client'

import Image from 'next/image'
import Link from 'next/link'
import { publicImageUrl } from '@/lib/storage'
import { useLang } from '@/lib/i18n/language-context'
import { productFormSchema } from '@/app/admin/products/schema'
import { useState } from 'react'
import type { ZodIssue } from 'zod'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { slugify } from '@/lib/validations'
import type { MetalPurity } from '@/lib/domain'

const PURITIES: MetalPurity[] = ['24k', '22k', '21k', '18k', 'silver']

export interface VariantInput {
  id?: string
  metalPurity: MetalPurity
  weightGrams?: number
  size?: string
  price: number
  stock: number
}

export interface ProductFormValues {
  name: string
  slug: string
  description: string
  metalType: string
  categoryId: string
  collectionId: string
  isFeatured: boolean
  isActive: boolean
  variants: VariantInput[]
  images: string[] // storage paths
}

// Plain names for the fields in a validation error: [English, Urdu].
// ur: needs native review
const FIELD_LABELS: Record<string, [string, string]> = {
  name: ['name', 'نام'],
  slug: ['web address name', 'ویب پتے کا نام'],
  description: ['description', 'تفصیل'],
  metalType: ['metal colour', 'دھات کا رنگ'],
  categoryId: ['category', 'زمرہ'],
  collectionId: ['collection', 'کلیکشن'],
  variants: ['variants', 'اقسام'],
  images: ['images', 'تصاویر'],
  metalPurity: ['purity', 'خالصیت'],
  weightGrams: ['weight', 'وزن'],
  size: ['size', 'سائز'],
  price: ['price', 'قیمت'],
  stock: ['stock', 'اسٹاک'],
}

function describeIssue(issue: ZodIssue, rtl: boolean): string {
  const lang = rtl ? 1 : 0
  const [root, index] = issue.path
  const field = String(issue.path[issue.path.length - 1])
  const label = FIELD_LABELS[field]?.[lang] ?? (rtl ? 'یہ خانہ' : 'this field')
  const prefix = root === 'variants' && typeof index === 'number' ? `${rtl ? 'قسم' : 'Variant'} ${index + 1}: ` : ''
  const empty = issue.code === 'invalid_type' && ['undefined', 'nan', 'null'].includes(issue.received)
  // ur: needs native review
  let problem = rtl ? 'درست نہیں' : 'is not valid'
  if (empty) problem = rtl ? 'ضروری ہے' : 'is required'
  else if (issue.code === 'too_small') {
    problem = issue.type === 'string'
      ? rtl ? `کم از کم ${issue.minimum} حروف ہوں` : `needs at least ${issue.minimum} characters`
      : rtl ? 'بہت کم ہے' : 'is too low'
  } else if (issue.code === 'too_big') {
    problem = issue.type === 'string'
      ? rtl ? `زیادہ سے زیادہ ${issue.maximum} حروف ہوں` : `can be at most ${issue.maximum} characters`
      : rtl ? `${issue.maximum} سے زیادہ نہیں ہو سکتا` : `cannot be more than ${issue.maximum}`
  }
  const message = `${label} ${problem}`
  return prefix ? prefix + message : message.charAt(0).toUpperCase() + message.slice(1)
}

interface CategoryOption {
  id: string
  name: string
}

interface CollectionOption {
  id: string
  name: string
}

export function ProductForm({
  initial,
  action,
  categories = [],
  collections = [],
}: {
  initial?: Partial<ProductFormValues>
  action: (values: ProductFormValues) => Promise<{ error?: string } | void>
  categories?: CategoryOption[]
  collections?: CollectionOption[]
}) {
  const router = useRouter()
  const { t, rtl } = useLang()
  const [editedSlug, setEditedSlug] = useState(Boolean(initial?.slug))
  const [name, setName] = useState(initial?.name ?? '')
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [metalType, setMetalType] = useState(initial?.metalType ?? '')
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? '')
  const [collectionId, setCollectionId] = useState(initial?.collectionId ?? '')
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false)
  const [isActive, setIsActive] = useState(initial?.isActive ?? true)
  const [variants, setVariants] = useState<VariantInput[]>(
    initial?.variants ?? [{ metalPurity: '22k', price: Number.NaN, stock: 0 }],
  )
  const [images, setImages] = useState<string[]>(initial?.images ?? [])
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const fieldError = (key: string) =>
    fieldErrors[key] ? <span role="alert" className="mt-1 block text-xs text-destructive">{fieldErrors[key]}</span> : null

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    setUploadError('')
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData()
        formData.set('file', file)
        const res = await fetch('/api/upload/product-image', { method: 'POST', body: formData })
        const json = await res.json().catch(() => ({}))
        if (!res.ok || !json.success || typeof json.path !== 'string') {
          setUploadError(`${file.name} — ${json.message || (rtl ? 'اپ لوڈ نہیں ہوا' : 'Upload failed')}`)
          return
        }
        setImages((prev) => [...prev, json.path])
      }
    } catch {
      setUploadError(rtl ? 'رابطہ منقطع ہو گیا۔ دوبارہ کوشش کریں۔' : 'Connection lost. Retry the missing images.')
    } finally {
      setUploading(false)
    }
  }

  const removeImage = (path: string) => setImages((prev) => prev.filter((p) => p !== path))

  const updateVariant = (i: number, patch: Partial<VariantInput>) =>
    setVariants((vs) => vs.map((v, idx) => (idx === i ? { ...v, ...patch } : v)))
  const addVariant = () =>
    setVariants((vs) => [...vs, { metalPurity: '22k', price: Number.NaN, stock: 0 }])
  const removeVariant = (i: number) => {
    setFieldErrors({}) // row numbers shift, so old messages would sit on the wrong row
    setVariants((vs) => vs.filter((_, idx) => idx !== i))
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setFieldErrors({})
    if (saving || uploading) return
    const values = { name: name.trim(), slug, description, metalType, categoryId, collectionId, isFeatured, isActive, variants, images }
    const parsed = productFormSchema.safeParse(values)
    if (!parsed.success) {
      const messages: Record<string, string> = {}
      for (const issue of parsed.error.issues) messages[issue.path.join('.')] ??= describeIssue(issue, rtl)
      setFieldErrors(messages)
      setError(Object.values(messages)[0])
      return
    }
    setSaving(true)
    try {
      const res = await action(values)
      if (res?.error) {
        setError(res.error)
        return
      }
      router.push('/admin/products')
      router.refresh()
    } catch {
      setError(rtl ? 'محفوظ نہیں ہو سکا۔ کیٹلاگ چیک کریں۔' : 'Could not confirm the save. Check the catalogue before retrying.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <Link href="/admin/products" className="text-sm text-primary hover:underline">{t('admin.productsNav')}</Link>
        <h1 className="mt-2 break-words font-headline text-3xl">{initial ? t('admin.editProduct') : t('admin.addProductTitle')}</h1>
        <p className="mt-1 break-words text-sm text-muted-foreground">{initial?.name ?? t('admin.addProductDesc')}</p>
      </div>
      <div className="surface-card space-y-4 rounded-xl p-4 sm:p-6">
        <h2 className="font-headline text-lg text-foreground">{t('admin.details')}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">{t('admin.name')}</span>
            <Input
              value={name} minLength={2} maxLength={200}
              onChange={(e) => {
                setName(e.target.value)
                if (!editedSlug) setSlug(slugify(e.target.value))
              }}
              required
            />
            {fieldError('name')}
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">{t('admin.slug')}</span>
            <Input value={slug} dir="ltr" pattern="[a-z0-9\-]+" minLength={2} maxLength={200}
              onChange={(e) => { setEditedSlug(true); setSlug(e.target.value) }} required />
            <span className="mt-1 block text-xs text-muted-foreground">
              {rtl ? 'انگریزی کے چھوٹے حروف، اعداد اور ہائفن استعمال کریں۔' : 'Use lowercase English letters, numbers and hyphens.'}
            </span>
            {fieldError('slug')}
          </label>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-foreground">{t('admin.metalColour')}</span>
          <Input
            maxLength={60} value={metalType}
            onChange={(e) => setMetalType(e.target.value)}
            placeholder={rtl ? 'مثلاً زرد، سفید یا گلابی سونا' : 'e.g. Yellow Gold, White Gold, Rose Gold'}
          />
          {fieldError('metalType')}
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">{rtl ? 'زمرہ' : 'Category'}</span>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">{rtl ? 'کوئی نہیں' : 'None'}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {fieldError('categoryId')}
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">{t('product.collection')}</span>
            <select
              value={collectionId}
              onChange={(e) => setCollectionId(e.target.value)}
              className="flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">{rtl ? 'کوئی نہیں' : 'None'}</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {fieldError('collectionId')}
          </label>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-foreground">{t('admin.descriptionField')}</span>
          <Textarea rows={4} maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} />
          {fieldError('description')}
        </label>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="h-5 w-5 accent-[hsl(var(--primary))]" />
            {t('admin.featuredField')}
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-5 w-5 accent-[hsl(var(--primary))]" />
            {t('admin.activeVisible')}
          </label>
        </div>
      </div>

      <div className="surface-card space-y-4 rounded-xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-lg text-foreground">{t('admin.variants')}</h2>
          <Button type="button" variant="outline" size="sm" onClick={addVariant}>+ {t('admin.addVariant')}</Button>
        </div>
        {fieldError('variants')}
        {variants.map((v, i) => (
          <div key={i} className="grid grid-cols-2 gap-3 rounded-md border border-border p-3 md:grid-cols-3 xl:grid-cols-6">
            <label className="block">
              <span className="mb-1 block text-xs text-muted-foreground">{t('admin.purity')}</span>
              <select
                value={v.metalPurity}
                onChange={(e) => updateVariant(i, { metalPurity: e.target.value as MetalPurity })}
                className="flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {PURITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              {fieldError(`variants.${i}.metalPurity`)}
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-muted-foreground">{t('product.weight')} (g)</span>
              <Input type="number" step="0.001" min="0.001" max="1000" value={v.weightGrams ?? ''} onChange={(e) => updateVariant(i, { weightGrams: e.target.value ? Number(e.target.value) : undefined })} />
              {fieldError(`variants.${i}.weightGrams`)}
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-muted-foreground">{t('product.size')}</span>
              <Input maxLength={20} value={v.size ?? ''} onChange={(e) => updateVariant(i, { size: e.target.value || undefined })} />
              {fieldError(`variants.${i}.size`)}
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-muted-foreground">{rtl ? 'قیمت' : 'Price'} (PKR)</span>
              <Input type="number" required min="0" step="1" value={Number.isNaN(v.price) ? '' : v.price} onChange={(e) => updateVariant(i, { price: e.target.valueAsNumber })} />
              {fieldError(`variants.${i}.price`)}
            </label>
            <div className="col-span-2 flex items-end gap-2">
              <label className="block min-w-0 flex-1">
                <span className="mb-1 block text-xs text-muted-foreground">{t('admin.stockField')}</span>
                <Input type="number" required min="0" step="1" value={Number.isNaN(v.stock) ? '' : v.stock} onChange={(e) => updateVariant(i, { stock: e.target.valueAsNumber })} />
                {fieldError(`variants.${i}.stock`)}
              </label>
              {variants.length > 1 ? (
                <Button type="button" variant="ghost" size="sm" onClick={() => removeVariant(i)} className="text-destructive">
                  {t('cart.remove')}
                </Button>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      {/* Images */}
      <div className="surface-card space-y-4 rounded-xl p-4 sm:p-6">
        <h2 className="font-headline text-lg text-foreground">{rtl ? 'تصاویر' : 'Product images'}</h2>
        {fieldError('images')}
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground text-center hover:border-primary/40 focus-within:ring-2 focus-within:ring-primary">
          <span>{uploading ? (rtl ? 'اپ لوڈ ہو رہا ہے…' : 'Uploading…') : (rtl ? 'تصاویر منتخب کریں' : 'Choose images')}</span>
          <span className="text-xs">JPG, PNG, WebP, HEIC · ≤ 8 MB</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic"
            multiple
            className="sr-only"
            onChange={(e) => {
              void handleUpload(e.target.files)
              e.target.value = ''
            }}
            disabled={uploading}
          />
        </label>
        {uploadError ? <p role="alert" className="break-words text-sm text-destructive">{uploadError}</p> : null}
        {images.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((path, index) => (
              <div key={path} className="min-w-0">
                <div className="relative aspect-square overflow-hidden rounded-lg border border-border">
                  <Image src={publicImageUrl(path)} fill sizes="(max-width: 640px) 45vw, 22vw"
                    alt={`${name} ${index + 1}`} className="object-cover" />
                  <button type="button" onClick={() => removeImage(path)}
                    aria-label={`${t('cart.remove')} ${index + 1}`}
                    className="absolute end-1 top-1 h-10 w-10 rounded-full bg-background/90 text-xl text-foreground">
                    ×
                  </button>
                </div>
                {index === 0 ? (
                  <p className="mt-2 text-center text-sm text-primary">{rtl ? 'سرورق' : 'Cover image'}</p>
                ) : (
                  <Button type="button" variant="ghost" className="w-full whitespace-normal px-1"
                    onClick={() => setImages([path, ...images.filter((image) => image !== path)])}>
                    {rtl ? 'سرورق بنائیں' : 'Make cover'}
                  </Button>
                )}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="sticky bottom-0 z-10 space-y-3 border-t border-border bg-background/95 py-3 backdrop-blur">
        {error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={saving || uploading} className="bg-primary text-primary-foreground hover:bg-primary/90">
            {saving ? t('admin.saving') : t('admin.saveProduct')}
          </Button>
          <Button type="button" variant="outline" disabled={saving} onClick={() => router.push('/admin/products')}>
            {t('admin.cancel')}
          </Button>
        </div>
      </div>
    </form>
  )
}
