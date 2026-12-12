'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogDescription,
  AlertDialogCancel, AlertDialogTrigger, AlertDialogFooter,
} from '@/components/ui/alert-dialog'
import { useLang } from '@/lib/i18n/language-context'
import { deleteProductAction } from '@/app/admin/products/actions'

export function DeleteProductButton({ id, slug, name }: { id: string; slug: string; name: string }) {
  const router = useRouter()
  const { t, rtl } = useLang()
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const label = rtl ? 'حذف کریں' : 'Delete'

  const handleDelete = async () => {
    setDeleting(true)
    setError('')
    try {
      const res = await deleteProductAction(id, slug)
      if (res.error) return setError(res.error)
      setOpen(false)
      router.refresh()
    } catch {
      setError(rtl ? 'حذف نہیں ہو سکا۔ دوبارہ کوشش کریں۔' : 'Could not delete this product. Please try again.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={(value) => {
      if (deleting) return
      setError('')
      setOpen(value)
    }}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="ghost" className="px-3 text-destructive" aria-label={`${label} ${name}`}>{label}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-[min(28rem,92vw)] rounded-xl">
        <AlertDialogTitle className="break-words">{rtl ? `${name} کو حذف کریں؟` : `Delete “${name}”?`}</AlertDialogTitle>
        <AlertDialogDescription>
          {rtl ? 'یہ عمل واپس نہیں ہو سکتا۔ شے کو صرف چھپانے کے لیے اسے غیر فعال کریں۔' : 'Deletion is permanent. To hide this piece from the store, edit it and turn off Active instead.'}
        </AlertDialogDescription>
        {error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>{t('admin.cancel')}</AlertDialogCancel>
          <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleting}>{deleting ? '…' : label}</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
