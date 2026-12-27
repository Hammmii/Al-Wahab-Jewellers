'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'

export default function SetPasswordPage() {
  const router = useRouter()
  const [ready, setReady] = useState<boolean | null>(null)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    if (!supabase) {
      setReady(false)
      return
    }
    const params = new URLSearchParams(window.location.search)
    const tokenHash = params.get('token_hash')
    const type = params.get('type')
    const verify = tokenHash && type
      ? supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as 'invite' | 'recovery' })
      : Promise.resolve({ error: null })
    verify.then(() => {
      // Remove the one-time token from the address bar once it is used.
      if (tokenHash) window.history.replaceState(null, '', window.location.pathname)
      supabase.auth.getSession().then(({ data }) => setReady(Boolean(data.session)))
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('Use at least 8 characters.')
      return
    }
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }
    const supabase = createClient()
    if (!supabase) return
    setSaving(true)
    const { error } = await supabase.auth.updateUser({ password })
    setSaving(false)
    if (error) {
      setError(error.message)
      return
    }
    router.replace('/admin')
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-6 py-16">
      <h1 className="font-headline text-3xl text-foreground">Set your admin password</h1>

      {ready === null && <p className="mt-6 text-muted-foreground">Checking your link…</p>}

      {ready === false && (
        <div className="mt-6 space-y-4">
          <p className="text-muted-foreground">
            This link is not valid or has expired. Ask for a new invite, or sign in if you already set a password.
          </p>
          <Link href="/admin/login" className="text-primary underline">Go to admin sign in</Link>
        </div>
      )}

      {ready === true && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <label className="block space-y-1">
            <span className="text-sm text-muted-foreground">New password (8+ characters)</span>
            <Input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <label className="block space-y-1">
            <span className="text-sm text-muted-foreground">Confirm password</span>
            <Input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          </label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? 'Saving…' : 'Save password'}
          </Button>
        </form>
      )}
    </main>
  )
}
