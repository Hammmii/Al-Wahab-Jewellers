import { NextRequest, NextResponse } from 'next/server'
import { quoteSchema } from '@/components/try-on/quote-schema'
import { sendEmail } from '@/lib/email/send'
import { saveContactSubmission } from '@/lib/submissions'
import {
  VirtualTryOnConfirmationEmail,
  VirtualTryOnNotificationEmail,
} from '@/lib/email/templates/virtual-try-on'

export async function POST(request: NextRequest) {
  const result = quoteSchema.safeParse(await request.json().catch(() => null))
  if (!result.success) {
    return NextResponse.json({ success: false, errors: result.error.format() }, { status: 400 })
  }

  // The preview stays on the device. Email is the only delivery channel for quotes.
  // Persist first so the request is kept even when email is not configured.
  const details = result.data
  const submissionId = await saveContactSubmission({
    name: details.name,
    email: details.email ?? '',
    phone: details.phone,
    message: `Virtual try-on request: ${details.ringId}`,
  })

  const notification = await sendEmail({
    to: process.env.NOTIFY_EMAIL ?? '',
    subject: `Virtual try-on request for ${details.ringId}`,
    react: VirtualTryOnNotificationEmail(details),
  }).catch(() => null)

  if (!submissionId && !notification?.id) {
    return NextResponse.json({ success: false }, { status: 503 })
  }

  if (details.email) {
    await sendEmail({
      to: details.email,
      subject: 'We received your virtual try-on request',
      react: VirtualTryOnConfirmationEmail(details),
    }).catch(() => console.error('[virtual-try-on] confirmation email failed'))
  }

  return NextResponse.json({ success: true }, { status: 201 })
}
