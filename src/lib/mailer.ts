import { Resend } from 'resend'
import type { Order } from '@/types'

// Initialize Resend — will be null if no API key is set
const resendApiKey = process.env.RESEND_API_KEY;
let resend: Resend | null = null;
if (resendApiKey && resendApiKey.startsWith('re_')) {
  resend = new Resend(resendApiKey);
}

export async function sendOrderNotificationEmail(order: Order): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL;
  
  if (!adminEmail) {
    console.warn('[Mailer] ADMIN_EMAIL env var not set — skipping email notification');
    return;
  }

  if (!resend) {
    console.warn('[Mailer] RESEND_API_KEY not set or invalid — skipping email notification');
    return;
  }

  try {
    // IMPORTANT: With Resend's free plan, you can ONLY send from:
    //   1. "onboarding@resend.dev" (testing)
    //   2. A domain you've verified in the Resend dashboard
    // Using any other FROM_EMAIL will cause a 403 error.
    //
    // For production, verify your domain at https://resend.com/domains
    // then set FROM_EMAIL=orders@yourdomain.com in .env.local
    const fromEmail = process.env.FROM_EMAIL || 'onboarding@resend.dev';

    console.log(`[Mailer] Sending order notification to ${adminEmail} from ${fromEmail}...`);
    console.log(`[Mailer] Order: ${order.id} | Customer: ${order.customerName} | Qty: ${order.quantity}`);
    
    const { data, error } = await resend.emails.send({
      from: `Eco Water Bottle <${fromEmail}>`,
      to: [adminEmail],
      subject: `New Order ${order.id} - ${order.customerName} (${order.quantity} bottles)`,
      html: buildOrderEmailHTML(order),
    });

    if (error) {
      console.error('[Mailer] Resend API returned error:', JSON.stringify(error, null, 2));
      
      // Common errors and their fixes:
      if (JSON.stringify(error).includes('validation_error') || JSON.stringify(error).includes('not verified')) {
        console.error('[Mailer] FIX: Your FROM_EMAIL domain is not verified in Resend.');
        console.error('[Mailer] Either verify your domain at https://resend.com/domains');
        console.error('[Mailer] or set FROM_EMAIL=onboarding@resend.dev for testing.');
      }
      return;
    }

    console.log('[Mailer] Email sent successfully! ID:', data?.id);
  } catch (error: any) {
    console.error('[Mailer] Exception while sending email:', error?.message || error);
    console.error('[Mailer] Full error:', JSON.stringify(error, null, 2));
  }
}

function buildOrderEmailHTML(order: Order): string {
  const createdDate = order.createdAt
    ? new Date(order.createdAt).toLocaleString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric',
        hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata',
      })
    : 'Just now';

  return `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; color: #1a1a16; line-height: 1.6; border: 1px solid #e1e9e3; border-radius: 16px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 40px;">
        <h1 style="color: #1c3a2a; border-bottom: 2px solid #f5f0e8; padding-bottom: 20px; margin-top: 0; font-size: 26px;">New Bulk Order Request</h1>
        <p style="color: #64746d; font-size: 15px;">A new order has been submitted via the website.</p>
      </div>

      <div style="background-color: #f5f0e8; padding: 25px; border-radius: 12px; margin-bottom: 30px;">
        <h3 style="margin-top: 0; color: #1c3a2a; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700;">Order Overview</h3>
        <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
          <tr>
            <td style="padding: 10px 0; color: #64746d; width: 40%; font-size: 14px;">Order ID:</td>
            <td style="padding: 10px 0; font-weight: bold; color: #1c3a2a; font-size: 16px;">${order.friendlyId || order.id}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #64746d; font-size: 14px;">Product:</td>
            <td style="padding: 10px 0; color: #1a1a16;">${order.productName}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #64746d; font-size: 14px;">Capacity:</td>
            <td style="padding: 10px 0; color: #1a1a16;">${order.capacity}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #64746d; font-size: 14px;">Quantity:</td>
            <td style="padding: 10px 0; font-weight: bold; color: #1c3a2a; font-size: 18px;">${order.quantity} bottles</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #64746d; font-size: 14px;">Design:</td>
            <td style="padding: 10px 0; color: #1a1a16;">${order.designName}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #64746d; font-size: 14px;">Ordered at:</td>
            <td style="padding: 10px 0; color: #1a1a16;">${createdDate}</td>
          </tr>
        </table>
      </div>

      <div style="margin-bottom: 30px; padding: 0 10px;">
        <h3 style="margin-top: 0; color: #1c3a2a; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700;">Customer Contact</h3>
        <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
          <tr>
            <td style="padding: 10px 0; color: #64746d; width: 40%; font-size: 14px;">Name:</td>
            <td style="padding: 10px 0; color: #1a1a16; font-weight: 600;">${order.customerName}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #64746d; font-size: 14px;">Phone:</td>
            <td style="padding: 10px 0;"><a href="tel:${order.phone}" style="color: #1c3a2a; text-decoration: none; font-weight: 500;">${order.phone}</a></td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #64746d; font-size: 14px;">WhatsApp:</td>
            <td style="padding: 10px 0;"><a href="https://wa.me/91${order.whatsappNumber}" style="color: #25d366; text-decoration: none; font-weight: 500;">+91 ${order.whatsappNumber}</a></td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #64746d; font-size: 14px;">Email:</td>
            <td style="padding: 10px 0; color: #1a1a16;">${order.email || '—'}</td>
          </tr>
        </table>
      </div>

      <div style="margin-bottom: 30px; padding: 20px; border: 1px dashed #d8e2dc; border-radius: 12px; background-color: #fafdfb;">
        <h3 style="margin-top: 0; color: #1c3a2a; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700;">Shipping Destination</h3>
        <p style="margin: 10px 0 0 0; color: #1a1a16; font-size: 14px;">
          ${order.addressLine}<br>
          ${order.city}, ${order.state} — ${order.pincode}
        </p>
      </div>

      ${order.notes ? `
      <div style="margin-bottom: 35px; border-left: 4px solid #f5f0e8; padding-left: 20px;">
        <h3 style="margin-top: 0; color: #1c3a2a; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700;">Special Instructions</h3>
        <p style="margin: 10px 0 0 0; font-style: italic; color: #1a1a16; font-size: 14px;">"${order.notes}"</p>
      </div>
      ` : ''}

      <div style="text-align: center; margin-top: 50px;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/admin/orders" style="display: inline-block; background-color: #1c3a2a; color: #ffffff; padding: 18px 36px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 12px rgba(28, 58, 42, 0.15);">Review in Admin Panel</a>
        <p style="margin-top: 25px; color: #64746d; font-size: 12px;">This is an automated notification from Eco Water Bottle.</p>
      </div>
    </div>
  `;
}

// ────────────────────────────────────────────────────────────────────────────────
// E-COMMERCE ORDER EMAILS (Super Mart — Razorpay checkout)
// ────────────────────────────────────────────────────────────────────────────────

export async function sendOrderConfirmationToCustomer(order: any): Promise<void> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.warn('[Email] RESEND_API_KEY not set — skipping customer email')
      return
    }

    const { Resend } = await import('resend')
    const resend = new Resend(process.env.RESEND_API_KEY)

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://supermart.in'
    const carePhone = process.env.CUSTOMER_CARE_PHONE || 'our support team'

    // Format order date
    let orderDateStr = 'N/A'
    try {
      const d = order.createdAt?.toDate ? order.createdAt.toDate() : new Date(order.createdAt)
      orderDateStr = d.toLocaleString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    } catch {}

    const html = buildCustomerEmailHTML({ order, siteUrl, carePhone, orderDateStr })

    let toEmail = order.userEmail
    const fromEmail = process.env.FROM_EMAIL || 'onboarding@resend.dev'
    const isTesting = !process.env.FROM_EMAIL || process.env.FROM_EMAIL === 'onboarding@resend.dev' || process.env.FROM_EMAIL.includes('onboarding')

    if (isTesting && process.env.ADMIN_EMAIL && toEmail !== process.env.ADMIN_EMAIL) {
      console.log(`[Email] Testing mode: Redirecting customer confirmation from ${toEmail} to admin ${process.env.ADMIN_EMAIL} to bypass Resend unverified recipient block`)
      toEmail = process.env.ADMIN_EMAIL
    }

    const subject = toEmail !== order.userEmail
      ? `Order Confirmed ✓ — ${order.id} | Super Mart [TEST FOR: ${order.userEmail}]`
      : `Order Confirmed ✓ — ${order.id} | Super Mart`

    await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      subject,
      html,
    })

    console.log(`[Email] Confirmation sent to customer: ${order.userEmail} (sent to: ${toEmail})`)
  } catch (error) {
    console.error('[Email] Failed to send customer confirmation:', error)
    // Do NOT rethrow — caller uses Promise.allSettled
  }
}

function buildCustomerEmailHTML({ order, siteUrl, carePhone, orderDateStr }: any): string {
  // Build items rows for the table
  const itemRows = (order.items || []).map((item: any) => `
    <tr style="border-bottom: 1px solid #EEEEEE;">
      <td style="padding: 12px 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 14px; color: #1A1A1A; line-height: 1.4;">
        <span style="font-weight: 600;">${item.name}</span>${item.brand ? `<br><span style="font-size: 12px; color: #78786C;">${item.brand}</span>` : ''}
      </td>
      <td style="padding: 12px 8px; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 14px; color: #78786C; text-align: center;">
        ×${item.quantity}
      </td>
      <td style="padding: 12px 0; font-family: 'Nunito Sans', Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; color: #1A1A1A; text-align: right;">
        ₹${(item.price * item.quantity).toLocaleString('en-IN')}
      </td>
    </tr>
  `).join('')

  // Build address block
  const addr = order.deliveryAddress || {}
  const addressBlock = [
    addr.name,
    addr.addressLine1,
    addr.addressLine2,
    addr.city && addr.state ? `${addr.city}, ${addr.state} — ${addr.pincode}` : '',
    addr.phone ? `Phone: ${addr.phone}` : '',
  ].filter(Boolean).join('<br>')

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmed</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:ital,opsz,wght@0,6..12,200..1000;1,6..12,200..1000&family=Inter:wght@300;400;500;600;700&display=swap');
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #F5F5F5; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F5F5F5; padding: 20px 0;">
    <tr>
      <td align="center">
        <!-- Main Card -->
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #FFFFFF; border: 1px solid #EEEEEE; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
          
          <!-- Header -->
          <tr>
            <td align="center" style="background-color: #2E7D32; padding: 32px 20px;">
              <h1 style="margin: 0; font-family: 'Nunito Sans', Helvetica, Arial, sans-serif; font-size: 28px; font-weight: 800; color: #FFFFFF; letter-spacing: -0.02em;">🛒 Super Mart</h1>
              <p style="margin: 6px 0 0 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 500; color: #C8E6C9; letter-spacing: 0.02em;">Order Confirmed ✓</p>
            </td>
          </tr>

          <!-- Success Banner -->
          <tr>
            <td align="center" style="padding: 32px 40px 20px 40px;">
              <div style="width: 56px; height: 56px; line-height: 56px; background-color: #E8F5E9; border-radius: 50%; font-size: 28px; text-align: center; margin-bottom: 16px;">✅</div>
              <h2 style="margin: 0; font-family: 'Nunito Sans', Helvetica, Arial, sans-serif; font-size: 22px; font-weight: 800; color: #1A1A1A; text-align: center;">Your order has been placed successfully!</h2>
              <p style="margin: 10px 0 0 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 14px; color: #78786C; text-align: center;">Order ID: <span style="font-family: monospace; font-weight: 600; color: #2E7D32; font-size: 15px;">${order.id}</span></p>
              <p style="margin: 4px 0 0 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 12px; color: #999999; text-align: center;">Placed on: ${orderDateStr}</p>
            </td>
          </tr>

          <!-- Items Ordered Table -->
          <tr>
            <td style="padding: 20px 40px;">
              <h3 style="margin: 0 0 12px 0; font-family: 'Nunito Sans', Helvetica, Arial, sans-serif; font-size: 16px; font-weight: 800; color: #1A1A1A; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 2px solid #EEEEEE; padding-bottom: 8px;">Items Ordered</h3>
              <table border="0" cellpadding="0" cellspacing="0" width="100%">
                <thead>
                  <tr style="border-bottom: 1px solid #EEEEEE;">
                    <th align="left" style="padding: 8px 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 11px; font-weight: 700; color: #78786C; text-transform: uppercase; letter-spacing: 0.05em;">Product</th>
                    <th align="center" style="padding: 8px 8px; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 11px; font-weight: 700; color: #78786C; text-transform: uppercase; letter-spacing: 0.05em; width: 60px;">Qty</th>
                    <th align="right" style="padding: 8px 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 11px; font-weight: 700; color: #78786C; text-transform: uppercase; letter-spacing: 0.05em; width: 80px;">Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemRows}
                </tbody>
              </table>
            </td>
          </tr>

          <!-- Totals Breakdown -->
          <tr>
            <td style="padding: 10px 40px 20px 40px;">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #FAFAFA; border: 1px solid #EEEEEE; border-radius: 12px; padding: 16px;">
                <tr>
                  <td style="padding: 6px 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 13px; color: #78786C;">Items total</td>
                  <td align="right" style="padding: 6px 0; font-family: 'Nunito Sans', Helvetica, Arial, sans-serif; font-size: 13px; color: #1A1A1A; font-weight: 600;">₹${order.subtotal?.toLocaleString('en-IN')}</td>
                </tr>
                ${order.totalSavings > 0 ? `
                <tr>
                  <td style="padding: 6px 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 13px; color: #2E7D32;">Discount</td>
                  <td align="right" style="padding: 6px 0; font-family: 'Nunito Sans', Helvetica, Arial, sans-serif; font-size: 13px; color: #2E7D32; font-weight: 700;">-₹${order.totalSavings?.toLocaleString('en-IN')}</td>
                </tr>
                ` : ''}
                <tr>
                  <td style="padding: 6px 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 13px; color: #78786C;">Delivery</td>
                  <td align="right" style="padding: 6px 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 13px; color: #1A1A1A; font-weight: 600;">${order.deliveryCharge === 0 ? 'FREE' : '₹' + order.deliveryCharge}</td>
                </tr>
                <tr style="border-top: 1px solid #EEEEEE;">
                  <td style="padding: 12px 0 0 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 15px; font-weight: 700; color: #1A1A1A;">Total Paid</td>
                  <td align="right" style="padding: 12px 0 0 0; font-family: 'Nunito Sans', Helvetica, Arial, sans-serif; font-size: 18px; font-weight: 800; color: #1A1A1A;">₹${order.totalAmount?.toLocaleString('en-IN')}</td>
                </tr>
              </table>
              <p style="margin: 8px 0 0 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 11px; color: #2E7D32; text-align: right; font-weight: 500;">Payment received via Razorpay ✓</p>
            </td>
          </tr>

          <!-- Shipping Address -->
          <tr>
            <td style="padding: 10px 40px 25px 40px;">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="border: 1px solid #EEEEEE; border-radius: 12px; padding: 16px;">
                <tr>
                  <td style="font-family: 'Nunito Sans', Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 800; color: #1A1A1A; padding-bottom: 8px;">📦 Delivering to:</td>
                </tr>
                <tr>
                  <td style="font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 13px; color: #555555; line-height: 1.5;">${addressBlock}</td>
                </tr>
                <tr>
                  <td style="font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 12px; color: #78786C; padding-top: 10px; border-top: 1px solid #F5F5F5; margin-top: 8px;">
                    Expected delivery: <span style="font-weight: 600; color: #1A1A1A;">${order.items?.[0]?.deliveryDays || 5} business days</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Track Order CTA -->
          <tr>
            <td align="center" style="padding: 10px 40px 30px 40px; border-bottom: 1px solid #F5F5F5;">
              <a href="${siteUrl}/products" style="display: inline-block; background-color: #2E7D32; color: #FFFFFF; font-family: 'Nunito Sans', Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; text-decoration: none; padding: 14px 36px; border-radius: 8px; box-shadow: 0 4px 10px rgba(46, 125, 50, 0.15);">Track My Order →</a>
            </td>
          </tr>

          <!-- Help / Support -->
          <tr>
            <td align="center" style="padding: 25px 40px; background-color: #FAFAFA;">
              <p style="margin: 0; font-family: 'Nunito Sans', Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 800; color: #1A1A1A;">Need help?</p>
              <p style="margin: 6px 0 0 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 13px; color: #555555;">📞 ${carePhone}</p>
              <p style="margin: 2px 0 0 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 11px; color: #78786C;">Mon–Sat, 9 AM – 6 PM</p>
            </td>
          </tr>

        </table>

        <!-- Footer -->
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin-top: 20px;">
          <tr>
            <td align="center" style="font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 11px; color: #999999; line-height: 1.5; padding: 0 20px;">
              © 2025 Super Mart. All rights reserved.<br><br>
              This email was sent to ${order.userEmail} because you placed an order with us.
            </td>
          </tr>
        </table>

      </td>
    </tr>
  </table>
</body>
</html>
  `
}

export async function sendNewOrderNotificationToAdmin(order: any): Promise<void> {
  try {
    if (!process.env.RESEND_API_KEY || !process.env.ADMIN_EMAIL) {
      console.warn('[Email] RESEND_API_KEY or ADMIN_EMAIL not set — skipping admin email')
      return
    }

    const { Resend } = await import('resend')
    const resend = new Resend(process.env.RESEND_API_KEY)

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://supermart.in'

    let orderDateStr = 'N/A'
    try {
      const d = order.createdAt?.toDate ? order.createdAt.toDate() : new Date(order.createdAt)
      orderDateStr = d.toLocaleString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    } catch {}

    const addr = order.deliveryAddress || {}
    const addressLines = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city && addr.state ? `${addr.city}, ${addr.state} — ${addr.pincode}` : '',
    ].filter(Boolean).join('<br>')

    const itemRows = (order.items || []).map((item: any) => `
      <tr style="border-bottom: 1px solid #EEEEEE;">
        <td style="padding: 10px 0; font-family: 'Inter', sans-serif; font-size: 13px; color: #333;">${item.name}</td>
        <td style="padding: 10px 8px; font-family: 'Inter', sans-serif; font-size: 13px; color: #666; text-align: center;">×${item.quantity}</td>
        <td style="padding: 10px 0; font-family: 'Inter', sans-serif; font-size: 13px; color: #333; text-align: right; font-weight: 600;">₹${(item.price * item.quantity).toLocaleString('en-IN')}</td>
      </tr>
    `).join('')

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>New Order Alert</title>
</head>
<body style="margin:0; padding:0; background-color:#F9F9F9; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
  <div style="max-width:600px; margin:20px auto; background-color:#FFFFFF; border:1px solid #E5E5E5; border-radius:8px; overflow:hidden;">
    <div style="background-color:#1A1A1A; padding:20px; color:#FFFFFF; text-align:center;">
      <h3 style="margin:0; font-size:14px; text-transform:uppercase; letter-spacing:2px; font-weight:400; color:#888;">Super Mart — Admin</h3>
      <h1 style="margin:5px 0 0 0; font-size:22px; font-weight:700; color:#FFF;">New Paid Order ✓</h1>
    </div>
    <div style="padding:30px;">
      
      <!-- Summary Box -->
      <div style="background-color:#F5F5F5; padding:20px; border-radius:6px; margin-bottom:25px;">
        <p style="margin:0; font-size:12px; color:#666; text-transform:uppercase;">Order ID</p>
        <h2 style="margin:2px 0 10px 0; font-size:20px; color:#1A1A1A; font-family:monospace;">${order.id}</h2>
        <div style="border-top:1px solid #E5E5E5; padding-top:10px; margin-top:10px; font-size:14px; color:#333;">
          <strong>Total:</strong> <span style="font-size:16px; color:#2E7D32; font-weight:700;">₹${order.totalAmount?.toLocaleString('en-IN')}</span> received via Razorpay ✓<br>
          <strong>Payment ID:</strong> <span style="font-family:monospace; font-size:12px;">${order.razorpayPaymentId || 'N/A'}</span><br>
          <strong>Placed:</strong> ${orderDateStr}
        </div>
      </div>

      <!-- Customer details -->
      <h4 style="margin:0 0 10px 0; font-size:13px; text-transform:uppercase; letter-spacing:1px; color:#555;">Customer Details</h4>
      <table style="width:100%; border-collapse:collapse; margin-bottom:25px; font-size:14px;">
        <tr>
          <td style="padding:6px 0; color:#666; width:100px;">Name</td>
          <td style="padding:6px 0; color:#111; font-weight:600;">${order.userName}</td>
        </tr>
        <tr>
          <td style="padding:6px 0; color:#666;">Phone</td>
          <td style="padding:6px 0; color:#111;">${addr.phone}</td>
        </tr>
        <tr>
          <td style="padding:6px 0; color:#666;">Email</td>
          <td style="padding:6px 0; color:#111;"><a href="mailto:${order.userEmail}" style="color:#0066CC; text-decoration:none;">${order.userEmail}</a></td>
        </tr>
      </table>

      <!-- Quick Actions -->
      <div style="margin-bottom:25px; text-align:center;">
        <a href="tel:${addr.phone}" style="display:inline-block; background-color:#EEEEEE; color:#333; padding:8px 16px; text-decoration:none; border-radius:4px; font-size:12px; font-weight:600; margin-right:10px;">📞 Call Customer</a>
        <a href="mailto:${order.userEmail}" style="display:inline-block; background-color:#EEEEEE; color:#333; padding:8px 16px; text-decoration:none; border-radius:4px; font-size:12px; font-weight:600;">✉ Email Customer</a>
      </div>

      <!-- Shipping Address -->
      <h4 style="margin:0 0 10px 0; font-size:13px; text-transform:uppercase; letter-spacing:1px; color:#555;">Delivery Address</h4>
      <div style="background-color:#FAFAFA; border:1px solid #E5E5E5; padding:15px; border-radius:6px; font-size:14px; color:#333; line-height:1.5; margin-bottom:25px;">
        <strong>${addr.name}</strong><br>
        ${addressLines}
      </div>

      <!-- Items Ordered -->
      <h4 style="margin:0 0 10px 0; font-size:13px; text-transform:uppercase; letter-spacing:1px; color:#555;">Items Ordered</h4>
      <table style="width:100%; border-collapse:collapse; margin-bottom:25px;">
        <thead>
          <tr style="border-bottom:2px solid #EEE;">
            <th align="left" style="padding:6px 0; font-size:11px; color:#666; text-transform:uppercase;">Product</th>
            <th align="center" style="padding:6px 8px; font-size:11px; color:#666; text-transform:uppercase; width:50px;">Qty</th>
            <th align="right" style="padding:6px 0; font-size:11px; color:#666; text-transform:uppercase; width:80px;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemRows}
        </tbody>
      </table>

      <!-- Order Summary -->
      <table style="width:100%; border-collapse:collapse; font-size:14px; margin-bottom:25px;">
        <tr>
          <td style="padding:6px 0; color:#666;">Subtotal</td>
          <td align="right" style="padding:6px 0; color:#333;">₹${order.subtotal?.toLocaleString('en-IN')}</td>
        </tr>
        <tr>
          <td style="padding:6px 0; color:#666;">Delivery</td>
          <td align="right" style="padding:6px 0; color:#333;">${order.deliveryCharge === 0 ? 'FREE' : '₹' + order.deliveryCharge}</td>
        </tr>
        <tr style="border-top:1px solid #DDD;">
          <td style="padding:10px 0 0 0; font-weight:700; color:#1A1A1A;">Total</td>
          <td align="right" style="padding:10px 0 0 0; font-weight:700; color:#2E7D32; font-size:16px;">₹${order.totalAmount?.toLocaleString('en-IN')}</td>
        </tr>
      </table>

      <!-- Call to Action -->
      <div style="border-top:1px solid #E5E5E5; padding-top:25px; text-align:center;">
        <div style="background-color:#FFF9E6; border:1px solid #FFE0B2; padding:15px; border-radius:6px; display:inline-block; text-align:left; margin-bottom:20px; font-size:13px; color:#555;">
          <strong style="color:#E65100;">⚡ Action Required</strong><br>
          Pack and ship this order to fulfill the customer's purchase.
        </div>
        <br>
        <a href="${siteUrl}/admin/orders" style="display:inline-block; background-color:#1A1A1A; color:#FFFFFF; padding:12px 30px; text-decoration:none; border-radius:6px; font-size:14px; font-weight:600; box-shadow:0 2px 5px rgba(0,0,0,0.1);">View in Admin Panel →</a>
      </div>

    </div>
    <div style="background-color:#F5F5F5; padding:15px; text-align:center; font-size:11px; color:#888; border-top:1px solid #E5E5E5;">
      Super Mart Admin Notification · © 2025
    </div>
  </div>
</body>
</html>
`

    await resend.emails.send({
      from: process.env.FROM_EMAIL || 'orders@supermart.in',
      to: process.env.ADMIN_EMAIL!,
      subject: `🛒 New Order — ${order.id} — ₹${order.totalAmount?.toLocaleString('en-IN')} — ${order.userName}`,
      html,
    })

    console.log(`[Email] New order notification sent to admin: ${process.env.ADMIN_EMAIL}`)
  } catch (error) {
    console.error('[Email] Failed to send admin notification:', error)
    // Do NOT rethrow
  }
}

export async function sendContactFormEmail({
  name,
  email,
  subject,
  message,
  orderId,
}: {
  name: string;
  email: string;
  subject: string;
  message: string;
  orderId?: string;
}): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.warn('[Mailer] ADMIN_EMAIL env var not set — skipping contact form email');
    return;
  }

  try {
    const { Resend } = await import('resend');
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.warn('[Mailer] RESEND_API_KEY not set — skipping contact form email');
      return;
    }
    const resend = new Resend(resendApiKey);
    const fromEmail = process.env.FROM_EMAIL || 'onboarding@resend.dev';

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 25px; border: 1px solid #e5e5e5; border-radius: 12px; background-color: #ffffff;">
        <h2 style="color: #2e7d32; border-bottom: 2px solid #f5f5f5; padding-bottom: 15px; margin-top: 0;">New Contact Form Message</h2>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr>
            <td style="padding: 6px 0; color: #666; font-size: 14px; width: 30%;">Name:</td>
            <td style="padding: 6px 0; font-weight: bold; color: #111; font-size: 14px;">${name}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #666; font-size: 14px;">Email:</td>
            <td style="padding: 6px 0; font-size: 14px;"><a href="mailto:${email}" style="color: #1565C0; text-decoration: none;">${email}</a></td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #666; font-size: 14px;">Subject:</td>
            <td style="padding: 6px 0; color: #111; font-size: 14px;">${subject}</td>
          </tr>
          ${orderId ? `
          <tr>
            <td style="padding: 6px 0; color: #666; font-size: 14px;">Order ID:</td>
            <td style="padding: 6px 0; font-family: monospace; font-size: 14px; font-weight: bold; color: #2e7d32;">${orderId}</td>
          </tr>
          ` : ''}
        </table>
        <div style="background-color: #fafafa; padding: 20px; border-radius: 8px; border-left: 4px solid #2e7d32; margin-top: 15px;">
          <h4 style="margin-top: 0; margin-bottom: 8px; color: #2e7d32; font-size: 12px; text-transform: uppercase; tracking-wider: 0.05em;">Message Body</h4>
          <p style="margin: 0; color: #333; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${message}</p>
        </div>
      </div>
    `;

    await resend.emails.send({
      from: `Super Mart Support <${fromEmail}>`,
      to: [adminEmail],
      subject: `[Contact Form] ${subject} ${orderId ? `(Order: ${orderId})` : ''}`,
      html,
    });
    console.log(`[Email] Contact form message sent successfully to admin: ${adminEmail}`);
  } catch (error) {
    console.error('[Email] Failed to send contact form notification:', error);
  }
}

export async function sendCancellationOutcomeEmail(order: any, isApproved: boolean, adminMessage: string): Promise<void> {
  try {
    const { Resend } = await import('resend');
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.warn('[Email] RESEND_API_KEY not set — skipping cancellation email');
      return;
    }

    const resend = new Resend(resendApiKey);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://supermart.in';
    const fromEmail = process.env.FROM_EMAIL || 'onboarding@resend.dev';
    
    let toEmail = order.userEmail || order.email;
    const isTesting = !process.env.FROM_EMAIL || process.env.FROM_EMAIL.includes('onboarding');
    
    if (isTesting && process.env.ADMIN_EMAIL && toEmail !== process.env.ADMIN_EMAIL) {
      toEmail = process.env.ADMIN_EMAIL;
    }

    const statusTitle = isApproved ? 'Cancellation Approved' : 'Cancellation Declined';
    const statusColor = isApproved ? '#2E7D32' : '#D32F2F'; // Green vs Red
    const statusIcon = isApproved ? '✅' : '❌';

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Update on your Order Cancellation</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
      </style>
    </head>
    <body style="margin: 0; padding: 0; background-color: #F5F5F5; font-family: 'Inter', sans-serif;">
      <table border="0" cellpadding="0" cellspacing="0" width="100%" style="padding: 20px 0;">
        <tr>
          <td align="center">
            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #FFFFFF; border: 1px solid #EEEEEE; border-radius: 12px; overflow: hidden;">
              <!-- Header -->
              <tr>
                <td align="center" style="background-color: #1A1A1A; padding: 24px;">
                  <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #FFFFFF;">Super Mart</h1>
                </td>
              </tr>
              <!-- Content -->
              <tr>
                <td style="padding: 30px 40px;">
                  <div style="text-align: center; margin-bottom: 24px;">
                    <div style="font-size: 32px; margin-bottom: 12px;">${statusIcon}</div>
                    <h2 style="margin: 0; font-size: 20px; font-weight: 700; color: ${statusColor};">${statusTitle}</h2>
                    <p style="margin: 8px 0 0 0; font-size: 14px; color: #666666;">Order ID: <span style="font-family: monospace; font-weight: 600; color: #1A1A1A;">${order.id}</span></p>
                  </div>

                  <p style="font-size: 15px; color: #333333; line-height: 1.6; margin-bottom: 24px;">
                    Hi ${order.deliveryAddress?.fullName || order.customerName || 'Customer'},<br><br>
                    ${isApproved 
                      ? 'Your request to cancel this order has been approved. If you had already completed payment, your refund has been initiated and will reflect in your original payment method shortly.'
                      : 'We have reviewed your request to cancel this order, but unfortunately, we are unable to process the cancellation at this time.'
                    }
                  </p>

                  <div style="background-color: #FAFAFA; border-left: 4px solid ${statusColor}; padding: 16px; border-radius: 4px; margin-bottom: 24px;">
                    <h4 style="margin: 0 0 8px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #666666;">Message from Support:</h4>
                    <p style="margin: 0; font-size: 14px; color: #1A1A1A; line-height: 1.5; white-space: pre-wrap;">${adminMessage || (isApproved ? 'Your order has been successfully cancelled.' : 'Your order is already being processed for shipping.')}</p>
                  </div>

                  <div style="text-align: center; margin-top: 32px; padding-top: 24px; border-top: 1px solid #EEEEEE;">
                    <a href="${siteUrl}/account/orders" style="display: inline-block; background-color: #1A1A1A; color: #FFFFFF; font-size: 14px; font-weight: 600; text-decoration: none; padding: 12px 24px; border-radius: 6px;">View Order Details</a>
                  </div>
                </td>
              </tr>
            </table>
            <p style="margin-top: 20px; font-size: 12px; color: #999999; text-align: center;">© 2025 Super Mart. All rights reserved.</p>
          </td>
        </tr>
      </table>
    </body>
    </html>
    `;

    await resend.emails.send({
      from: `Super Mart Support <${fromEmail}>`,
      to: [toEmail],
      subject: `Order ${order.id} — ${statusTitle}`,
      html,
    });

    console.log(`[Email] Cancellation outcome (${isApproved ? 'approved' : 'declined'}) sent to ${toEmail}`);
  } catch (error) {
    console.error('[Email] Failed to send cancellation outcome email:', error);
  }
}
