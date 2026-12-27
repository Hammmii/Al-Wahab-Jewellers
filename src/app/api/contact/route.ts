import { NextRequest, NextResponse } from 'next/server';
import { contactSchema } from '@/lib/validations';
import { saveContactSubmission } from '@/lib/submissions';
import { sendEmail } from '@/lib/email/send';
import { ContactNotificationEmail } from '@/lib/email/templates/contact-notification';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = contactSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, errors: result.error.format() },
        { status: 400 }
      );
    }

    const data = result.data;

    // Persist (no-op until Supabase is configured).
    const submissionId = await saveContactSubmission(data);

    // Notify the shop. Skipped unless RESEND_API_KEY, MAIL_FROM and NOTIFY_EMAIL are set.
    const email = await sendEmail({
      to: process.env.NOTIFY_EMAIL ?? '',
      subject: `New enquiry from ${data.name}`,
      react: ContactNotificationEmail(data),
    }).catch(() => ({ id: null }));

    if (!submissionId && !email.id) {
      return NextResponse.json({ success: false }, { status: 503 });
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Your message has been sent successfully. We will contact you soon!',
        reference: submissionId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error processing contact form:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
