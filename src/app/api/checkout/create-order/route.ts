import Razorpay from 'razorpay';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';
import { cookies } from 'next/headers';
import { getSiteSettings } from '@/lib/firestore';

export async function POST(request: Request) {
  // ── 1. VERIFY CUSTOMER SESSION ──
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('customer_session')?.value;
  if (!sessionCookie) {
    return Response.json(
      { error: 'You must be logged in to checkout' },
      { status: 401 }
    );
  }

  let decoded: any;
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    return Response.json(
      { error: 'Session expired. Please log in again.' },
      { status: 401 }
    );
  }

  const uid = decoded.uid;
  const email = decoded.email as string;
  const userName = (decoded.name || decoded.email) as string;

  // ── 2. PARSE AND VALIDATE REQUEST BODY ──
  let body: any;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { cartItems, deliveryAddress } = body;

  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return Response.json({ error: 'Cart is empty' }, { status: 400 });
  }
  if (
    !deliveryAddress?.name ||
    !deliveryAddress?.addressLine1 ||
    !deliveryAddress?.pincode
  ) {
    return Response.json(
      { error: 'Delivery address is incomplete' },
      { status: 400 }
    );
  }

  // ── 3. SERVER-SIDE PRICE + STOCK VALIDATION ──
  // CRITICAL: Never trust prices from the client. Always fetch from Firestore.
  const verifiedItems: any[] = [];

  for (const item of cartItems) {
    if (!item.productId || !item.quantity || item.quantity < 1) {
      return Response.json({ error: 'Invalid cart item' }, { status: 400 });
    }

    // Fetch product from Firestore using Admin SDK
    const productDoc = await adminDb
      .collection('products')
      .doc(item.productId)
      .get();

    if (!productDoc.exists) {
      return Response.json(
        { error: `Product not found: ${item.name || item.productId}` },
        { status: 400 }
      );
    }

    const serverProduct = productDoc.data()!;

    if (!serverProduct.isVisible) {
      return Response.json(
        { error: `"${serverProduct.name}" is no longer available` },
        { status: 400 }
      );
    }

    if (serverProduct.stock < item.quantity) {
      return Response.json(
        {
          error: `Only ${serverProduct.stock} units of "${serverProduct.name}" are available. Please update your cart.`,
        },
        { status: 400 }
      );
    }

    // Push verified item with SERVER price (completely ignore what client sent)
    verifiedItems.push({
      productId: item.productId,
      name: serverProduct.name,
      brand: serverProduct.brand || '',
      image: (serverProduct.images && serverProduct.images[0]) || '',
      slug: serverProduct.slug,
      price: serverProduct.price, // ← always use server price
      mrp: serverProduct.mrp || serverProduct.price,
      quantity: item.quantity,
      deliveryDays: serverProduct.deliveryDays || 5,
    });
  }

  // ── 4. CALCULATE TOTALS SERVER-SIDE ──
  const settings = await getSiteSettings();
  const freeDeliveryAbove = settings.freeDeliveryAbove ?? 499;
  const standardDeliveryCharge = settings.deliveryCharge ?? 49;

  const subtotal = verifiedItems.reduce(
    (sum: number, i: any) => sum + i.price * i.quantity,
    0
  );
  const totalSavings = verifiedItems.reduce(
    (sum: number, i: any) => sum + (i.mrp - i.price) * i.quantity,
    0
  );
  const deliveryCharge = subtotal >= freeDeliveryAbove ? 0 : standardDeliveryCharge;
  const totalAmount = subtotal + deliveryCharge;
  const amountInPaise = Math.round(totalAmount * 100); // Razorpay uses paise (smallest unit)

  // ── 5. CREATE RAZORPAY ORDER ──
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || keyId === 'rzp_test_xxxxxxxxxx' || keySecret === 'xxxxxxxxxxxxxxxxxx') {
    return Response.json(
      { error: 'Razorpay keys are not configured. Please replace the placeholder keys in your .env.local with your actual Razorpay Test Keys.' },
      { status: 400 }
    );
  }

  const razorpay = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });

  let rzpOrder: any;
  try {
    rzpOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `sm_${uid.slice(0, 6)}_${Date.now()}`,
      notes: {
        userId: uid,
        userEmail: email,
        itemCount: String(verifiedItems.length),
      },
    });
  } catch (err: any) {
    console.error('[Razorpay] Order creation failed:', err);
    return Response.json(
      { error: 'Payment system unavailable. Please try again.' },
      { status: 500 }
    );
  }

  // ── 6. PRE-CREATE ORDER IN FIRESTORE (status: payment_pending) ──
  // We create the order BEFORE payment so we have a record even if payment fails.
  const orderId = `SM-${Date.now()}`;

  await adminDb
    .collection('orders')
    .doc(orderId)
    .set({
      id: orderId,
      razorpayOrderId: rzpOrder.id,
      userId: uid,
      userEmail: email,
      userName,
      items: verifiedItems,
      deliveryAddress,
      subtotal,
      totalSavings,
      deliveryCharge,
      totalAmount,
      paymentStatus: 'pending',
      status: 'payment_pending',
      razorpayPaymentId: null,
      paidAt: null,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

  // ── 7. RETURN TO CLIENT ──
  return Response.json({
    razorpayOrderId: rzpOrder.id,
    amount: amountInPaise,
    currency: 'INR',
    orderId, // Our internal SM-XXXXXXXXX
  });
}
