import { NextRequest, NextResponse } from 'next/server';
import { customDesignSchema } from '@/lib/validations';
import { saveCustomDesignRequest } from '@/lib/submissions';
import { sendEmail } from '@/lib/email/send';
import { CustomDesignNotificationEmail } from '@/lib/email/templates/custom-design-notification';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = customDesignSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, errors: result.error.format() },
        { status: 400 }
      );
    }

    const data = result.data;

    // Persist (no-op until Supabase is configured).
    const requestId = await saveCustomDesignRequest({
      ...data,
      weight: data.weightGrams?.toString(),
      budget: data.budget?.toString() ?? '',
    });

    // Notify the shop. Skipped unless RESEND_API_KEY, MAIL_FROM and NOTIFY_EMAIL are set.
    const email = await sendEmail({
      to: process.env.NOTIFY_EMAIL ?? '',
      subject: `Custom design request from ${data.name}`,
      react: CustomDesignNotificationEmail({
        name: data.name,
        email: data.email,
        phone: data.phone,
        jewelryType: data.jewelryType,
        goldType: data.goldType,
        weightGrams: data.weightGrams,
        budget: data.budget,
        description: data.description,
      }),
    }).catch(() => ({ id: null }));

    if (!requestId && !email.id) {
      return NextResponse.json({ success: false }, { status: 503 });
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Custom design request submitted successfully',
        requestId: requestId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error processing custom design request:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
