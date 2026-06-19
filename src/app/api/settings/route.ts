import { NextResponse } from 'next/server';
import { getSiteSettings } from '@/lib/firestore';

export async function GET() {
  try {
    const settings = await getSiteSettings();

    // IMPORTANT: adminEmail is intentionally excluded from this response.
    // It is internal-only and must never be exposed to the public.
    return NextResponse.json({
      whatsappNumber: settings.whatsappNumber,
      phone: settings.phone,
      contactEmail: settings.contactEmail,
      location: settings.location,
      minOrderQtyGlobal: settings.minOrderQtyGlobal,
      customerCarePhone: settings.customerCarePhone,
      freeDeliveryAbove: settings.freeDeliveryAbove,
      deliveryCharge: settings.deliveryCharge,
      returnPolicyDays: settings.returnPolicyDays,
      returnPolicyNote: settings.returnPolicyNote,
      storeName: settings.storeName,
      storeTagline: settings.storeTagline,
    }, {
      status: 200,
      headers: {
        // Cache 10 minutes — settings change infrequently
        'Cache-Control': 'public, max-age=600',
      },
    });
  } catch (error) {
    console.error('GET /api/settings failed:', error);
    return NextResponse.json(
      { error: 'Failed to load settings' },
      { status: 500 }
    );
  }
}
