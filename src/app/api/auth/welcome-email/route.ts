import { NextRequest } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL = process.env.FROM_EMAIL || 'onboarding@resend.dev';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export async function POST(req: NextRequest) {
  try {
    const { name, email } = await req.json();
    if (!email) return Response.json({ error: 'Missing email' }, { status: 400 });

    await resend.emails.send({
      from: `Super Mart <${FROM_EMAIL}>`,
      to: email,
      subject: '🛒 Welcome to Super Mart! Your account is ready',
      html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Welcome to Super Mart</title>
</head>
<body style="margin:0;padding:0;background:#F5F5F5;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F5F5F5;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 16px rgba(0,0,0,0.08);max-width:560px;width:100%;">
          
          <!-- Header -->
          <tr>
            <td style="background:#2E7D32;padding:32px 40px;text-align:center;">
              <div style="display:inline-flex;align-items:center;gap:10px;">
                <div style="width:36px;height:36px;background:rgba(255,255,255,0.2);border-radius:50%;display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;">
                  <span style="font-size:18px;">🛒</span>
                </div>
                <span style="font-family:'Helvetica Neue',Arial,sans-serif;font-size:22px;font-weight:800;color:#ffffff;vertical-align:middle;letter-spacing:-0.5px;">Super Mart</span>
              </div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 40px 32px;">
              <h1 style="margin:0 0 8px;font-size:26px;font-weight:800;color:#1A1A1A;letter-spacing:-0.5px;">
                Welcome, ${name ? name.split(' ')[0] : 'there'}! 🎉
              </h1>
              <p style="margin:0 0 24px;font-size:15px;color:#555555;line-height:1.6;">
                Your Super Mart account has been successfully created. You're now part of our community and can enjoy exclusive deals, fast delivery, and a seamless shopping experience.
              </p>

              <!-- CTA Button -->
              <table cellpadding="0" cellspacing="0" style="margin-bottom:32px;">
                <tr>
                  <td style="background:#2E7D32;border-radius:8px;">
                    <a href="${SITE_URL}/products" target="_blank"
                      style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;font-family:'Helvetica Neue',Arial,sans-serif;">
                      Start Shopping →
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Features -->
              <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #EEEEEE;padding-top:24px;">
                <tr>
                  <td width="33%" style="padding:0 8px 0 0;vertical-align:top;text-align:center;">
                    <div style="font-size:24px;margin-bottom:6px;">🚀</div>
                    <div style="font-size:13px;font-weight:700;color:#1A1A1A;margin-bottom:4px;">Fast Delivery</div>
                    <div style="font-size:12px;color:#777777;">3–5 business days across India</div>
                  </td>
                  <td width="33%" style="padding:0 4px;vertical-align:top;text-align:center;">
                    <div style="font-size:24px;margin-bottom:6px;">🔒</div>
                    <div style="font-size:13px;font-weight:700;color:#1A1A1A;margin-bottom:4px;">Secure Payments</div>
                    <div style="font-size:12px;color:#777777;">UPI, Cards & Net Banking</div>
                  </td>
                  <td width="33%" style="padding:0 0 0 8px;vertical-align:top;text-align:center;">
                    <div style="font-size:24px;margin-bottom:6px;">↩️</div>
                    <div style="font-size:13px;font-weight:700;color:#1A1A1A;margin-bottom:4px;">Easy Returns</div>
                    <div style="font-size:12px;color:#777777;">7-day hassle-free returns</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#F9F9F9;padding:20px 40px;border-top:1px solid #EEEEEE;text-align:center;">
              <p style="margin:0 0 8px;font-size:12px;color:#999999;">
                You received this email because you signed up at
                <a href="${SITE_URL}" style="color:#2E7D32;text-decoration:none;">supermart.com</a>
              </p>
              <p style="margin:0;font-size:12px;color:#BBBBBB;">
                &copy; ${new Date().getFullYear()} Super Mart. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
      `.trim(),
    });

    return Response.json({ success: true });
  } catch (err: any) {
    console.error('[Welcome Email]', err?.message);
    // Don't fail the signup if email fails
    return Response.json({ success: false, error: err?.message });
  }
}
