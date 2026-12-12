'use client'

import { useLang } from '@/lib/i18n/language-context'
import { Button } from '@/components/ui/button'
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from '@/components/ui/alert-dialog'

export function ConfirmClear({ label, onClear }: { label: string; onClear: () => void }) {
  const { t, rtl } = useLang()
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="text-rose-300">{label}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>{label}{rtl ? '؟' : '?'}</AlertDialogTitle>
        <AlertDialogDescription>
          {rtl ? 'فہرست سے تمام اشیاء ہٹا دی جائیں گی۔' : 'This will remove every piece from this list.'}
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('admin.cancel')}</AlertDialogCancel>
          <AlertDialogAction onClick={onClear}>{label}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
