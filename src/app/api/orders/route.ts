import { NextRequest, NextResponse } from 'next/server'
import { orderFormSchema } from '@/lib/validations'
import { adminDb } from '@/lib/firebase-admin'
import { FieldValue } from 'firebase-admin/firestore'
import { sendOrderNotificationEmail } from '@/lib/mailer'
import type { Order } from '@/types'

// Simple in-memory rate limiting (Map<IP, {count, lastReset}>)
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const limit = 3;
  const windowMs = 3600000; // 1 hour
  
  const record = rateLimitMap.get(ip);
  if (!record || (now - record.lastReset) > windowMs) {
    rateLimitMap.set(ip, { count: 1, lastReset: now });
    return false;
  }
  
  if (record.count >= limit) {
    return true;
  }
  
  record.count += 1;
  return false;
}

export async function POST(req: NextRequest) {
  try {
    // 1. Content-Type check
    const contentType = req.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      return NextResponse.json({ error: "Invalid Content-Type. Must be application/json" }, { status: 400 });
    }
    
    // 2. User-Agent check
    if (!req.headers.get('user-agent')) {
      return NextResponse.json({ error: "Suspicious request: No User-Agent header" }, { status: 400 });
    }
    
    // 3. Rate limiting
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    if (isRateLimited(ip)) {
      return NextResponse.json({ error: "Too many orders placed from this address. Please wait an hour before trying again." }, { status: 429 });
    }
    
    const body = await req.json();
    
    // 4. Zod Validation
    const validation = orderFormSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ 
        error: "Invalid form data", 
        details: validation.error.flatten() 
      }, { status: 400 });
    }
    
    const data = validation.data;
    
    // 5. Additional Server-side Validation
    if (!/^\d{6}$/.test(data.pincode)) {
      return NextResponse.json({ error: "Invalid pincode. Must be exactly 6 digits." }, { status: 400 });
    }
    if (!/^\d{10}$/.test(data.phone)) {
      return NextResponse.json({ error: "Invalid phone number. Must be 10 digits." }, { status: 400 });
    }
    if (!/^\d{10}$/.test(data.whatsappNumber)) {
      return NextResponse.json({ error: "Invalid WhatsApp number. Must be 10 digits." }, { status: 400 });
    }
    if (!Number.isInteger(data.quantity) || data.quantity <= 0) {
      return NextResponse.json({ error: "Quantity must be a positive integer." }, { status: 400 });
    }
    
    // 6. Verify Product from Firestore
    const productSnap = await adminDb.collection('products').doc(data.productId).get();
    if (!productSnap.exists) {
      return Response.json({ error: "Product not found" }, { status: 400 });
    }
    
    const productData = productSnap.data()!;
    if (!productData.isVisible) {
      return Response.json({ error: "Product currently unavailable" }, { status: 400 });
    }
    
    // Check minimum order quantity
    const minQty = productData.minOrderQty || 100;
    if (data.quantity < minQty) {
      return Response.json({ error: `Minimum order for this product is ${minQty} bottles` }, { status: 400 });
    }
    
    // 7. Save to Firestore via Admin SDK
    const friendlyId = `EWB-${Math.floor(10000 + Math.random() * 90000)}`;
    const orderDocId = friendlyId;

    const orderData: any = {
      id: orderDocId,
      friendlyId: orderDocId,
      customerName: data.customerName,
      phone: data.phone,
      whatsappNumber: data.whatsappNumber,
      email: data.email || null,
      addressLine: data.addressLine,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      productId: data.productId,
      productName: data.productName || productData.name,
      capacity: data.capacity,
      quantity: data.quantity,
      designId: data.designId,
      designName: data.designName || (productData.designs?.find((d: any) => d.id === data.designId)?.name || 'Standard'),
      notes: data.notes || null,
      status: 'received',
      agreedPricePerUnit: null,
      courierName: null,
      trackingNumber: null,
      adminNotes: null,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    await adminDb.collection('orders').doc(orderDocId).set(orderData);
    const orderId = orderDocId;
    
    // 8. Email Notification to Admin
    try {
      const orderForEmail: Order = { 
        ...data, 
        id: orderId, 
        friendlyId: orderId,
        productName: data.productName || productData.name,
        designName: data.designName || 'Standard',
        email: data.email || null,
        notes: data.notes || null,
        status: 'received',
        agreedPricePerUnit: null,
        courierName: null,
        trackingNumber: null,
        adminNotes: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      sendOrderNotificationEmail(orderForEmail).catch((err: any) => {
        console.error("Background Email failure:", err);
      });
    } catch (err) {
      console.error("Sync Email trigger failure:", err);
    }

    return NextResponse.json({
      success: true,
      orderId: orderId,
      message: "Your order has been placed. Our team will contact you soon."
    }, { status: 201 });

  } catch (error) {
    console.error("Order Creation API Error:", error);
    return NextResponse.json({ error: "Could not process order. Please try again later." }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 });
    }
    
    // Validate ID format (EWB- followed by 5 digits)
    if (!/^EWB-\d{5}$/.test(id)) {
      return NextResponse.json({ error: "Invalid Order ID format. Example: EWB-12345" }, { status: 400 });
    }
    
    const orderSnap = await adminDb.collection('orders').doc(id).get();
    if (!orderSnap.exists) {
      return Response.json({ error: "Order not found. Please verify your Order ID." }, { status: 404 });
    }
    
    const order = orderSnap.data()!;
    
    // 9. Return ONLY public/safe fields wrapped in success object
    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        customerName: order.customerName,
        productName: order.productName,
        capacity: order.capacity,
        quantity: order.quantity,
        designName: order.designName,
        status: order.status,
        courierName: order.courierName,
        trackingNumber: order.trackingNumber,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      }
    });
  } catch (error) {
    console.error("Order Retrieval API Error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again later." }, { status: 500 });
  }
}
