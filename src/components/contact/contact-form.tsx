'use client'

import { ShopContact } from '@/components/common/shop-contact'


import { cloneElement, useId, useState, type ReactElement } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { contactSchema, type ContactInput } from '@/lib/validations'
import { IconPurity } from '@/components/icons'
import { useLang } from '@/lib/i18n/language-context'

export function ContactForm() {
  const { t, rtl } = useLang()
  const [failed, setFailed] = useState(false)
  const [done, setDone] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema) })

  const onSubmit = async (data: ContactInput) => {
    setFailed(false)
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok || !(await response.json()).success) {
        setFailed(true)
        return
      }
      reset()
      setDone(true)
    } catch {
      setFailed(true)
    }
  }

  if (done) {
    return (
      <div role="status" className="surface-card flex flex-col items-center rounded-xl p-10 text-center">
        <span className="text-primary">
          <IconPurity className="h-10 w-10" />
        </span>
        <h3 className="mt-4 font-headline text-2xl text-foreground">{t('contact.sentTitle')}</h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">{t('contact.sentDesc')}</p>
        <Button variant="outline" className="mt-6" onClick={() => setDone(false)}>
          {t('contact.sendAnother')}
        </Button>
      </div>
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="surface-card min-w-0 space-y-5 rounded-xl p-4 sm:p-6 lg:p-8">
      <Field label={t('field.name')} error={errors.name && (rtl ? '۲ سے ۸۰ حروف کا نام درج کریں۔' : errors.name.message)}>
        <Input required aria-invalid={!!errors.name} {...register('name', { setValueAs: (value: string) => value.trim() })} autoComplete="name" />
      </Field>
      <div className="grid gap-5 lg:grid-cols-2">
        <Field label={t('field.email')} error={errors.email && (rtl ? 'درست ای میل درج کریں۔' : errors.email.message)}>
          <Input type="email" dir="ltr" required aria-invalid={!!errors.email} {...register('email', { setValueAs: (value: string) => value.trim() })} autoComplete="email" />
        </Field>
        <Field label={t('field.phone')} error={errors.phone && (rtl ? 'درست پاکستانی موبائل نمبر درج کریں۔' : errors.phone.message)}>
          <Input type="tel" dir="ltr" required aria-invalid={!!errors.phone} {...register('phone', { setValueAs: (value: string) => value.trim() })} placeholder="0300 1234567" autoComplete="tel" />
        </Field>
      </div>
      <Field label={t('field.message')} error={errors.message && (rtl ? 'پیغام ۱۰ سے ۲۰۰۰ حروف کے درمیان ہونا چاہیے۔' : errors.message.message)}>
        <Textarea dir="auto" rows={5} maxLength={2000} required aria-invalid={!!errors.message} {...register('message', { setValueAs: (value: string) => value.trim() })} />
      </Field>
      {failed && <ShopContact />}
      {failed && (
        <p role="alert" className="text-sm text-foreground">
          {rtl ? 'پیغام کی تصدیق نہیں ہو سکی۔ دوبارہ کوشش کریں یا ہمیں فون کریں۔' : 'We couldn’t confirm delivery. Please try again or call the shop.'}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full bg-primary text-primary-foreground hover:bg-primary/90" disabled={isSubmitting}>
        {isSubmitting ? t('cta.sending') : t('cta.send')}
      </Button>
    </form>
  )
}

type LinkedInput = { id?: string; 'aria-describedby'?: string }

function Field({ label, error, children }: { label: string; error?: string; children: ReactElement<LinkedInput> }) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
      {cloneElement(children, { id, 'aria-describedby': error ? errorId : undefined })}
      {error ? <span id={errorId} role="alert" className="mt-1 block text-sm text-rose-300">{error}</span> : null}
    </div>
  )
}
