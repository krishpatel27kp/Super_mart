import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sendContactFormEmail } from '@/lib/mailer';

// In-memory rate limiting map (Simple IP-based tracking)
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();

const contactSchema = z.object({
  name: z.string().min(1, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  orderId: z.string().optional().or(z.literal('')),
  subject: z.enum(['Order & Tracking', 'Returns & Refunds', 'Payment Issue', 'Product Query', 'Other']),
  message: z.string().min(10, 'Message must be at least 10 characters').max(500, 'Message cannot exceed 500 characters'),
});

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for') || 'anonymous';
  const now = Date.now();

  // Rate limit check: 3 submissions per IP per hour (3,600,000 ms)
  const limit = rateLimitMap.get(ip) || { count: 0, lastReset: now };
  if (now - limit.lastReset > 3600000) {
    limit.count = 0;
    limit.lastReset = now;
  }

  if (limit.count >= 3) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again in an hour.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const validated = contactSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.issues[0]?.message || 'Invalid form data' },
        { status: 400 }
      );
    }

    const { name, email, orderId, subject, message } = validated.data;

    // Send email to ADMIN_EMAIL via Resend helper
    await sendContactFormEmail({ name, email, subject, message, orderId: orderId || undefined });

    // Increment rate limit count
    limit.count++;
    rateLimitMap.set(ip, limit);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[Contact API] Error processing contact form submission:', error);
    return NextResponse.json(
      { error: 'Internal server error. Please try again later.' },
      { status: 500 }
    );
  }
}
