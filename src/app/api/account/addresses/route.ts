import { cookies } from 'next/headers';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';
import { customAlphabet } from 'nanoid';

// Generate safe 8-character IDs for addresses
const generateAddressId = customAlphabet('1234567890abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', 8);

async function verifyCustomer(): Promise<string | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('customer_session')?.value;
  if (!sessionCookie) return null;
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    return decoded.uid;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const uid = await verifyCustomer();
  if (!uid) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const snapshot = await adminDb
      .collection('users')
      .doc(uid)
      .collection('addresses')
      .orderBy('createdAt', 'desc')
      .get();

    const userDoc = await adminDb.collection('users').doc(uid).get();
    const defaultAddressId = userDoc.data()?.defaultAddressId || null;

    const addresses = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      isDefault: doc.id === defaultAddressId,
    }));

    return Response.json(addresses);
  } catch (err: any) {
    console.error('[AddressesAPI] GET error:', err);
    return Response.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const uid = await verifyCustomer();
  if (!uid) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { name, phone, addressLine1, addressLine2, city, state, pincode, type } = body;

  // Validate required fields
  if (!name || !phone || !addressLine1 || !city || !state || !pincode || !type) {
    return Response.json(
      { error: 'Missing required fields: name, phone, addressLine1, city, state, pincode, type' },
      { status: 400 }
    );
  }

  try {
    const addressId = generateAddressId();
    const addressRef = adminDb
      .collection('users')
      .doc(uid)
      .collection('addresses')
      .doc(addressId);

    const addressData = {
      id: addressId,
      name,
      phone,
      addressLine1,
      addressLine2: addressLine2 || '',
      city,
      state,
      pincode,
      type: type || 'home',
      createdAt: Timestamp.now(),
    };

    await addressRef.set(addressData);

    // If this is the user's first address, set it as default
    const userRef = adminDb.collection('users').doc(uid);
    const userDoc = await userRef.get();
    if (!userDoc.data()?.defaultAddressId) {
      await userRef.update({ defaultAddressId: addressId });
    }

    return Response.json({ success: true, addressId });
  } catch (err: any) {
    console.error('[AddressesAPI] POST error:', err);
    return Response.json({ error: 'Failed to create address' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const uid = await verifyCustomer();
  if (!uid) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { addressId, setAsDefault, ...fields } = body;

  if (!addressId) {
    return Response.json({ error: 'addressId required' }, { status: 400 });
  }

  try {
    const addrRef = adminDb
      .collection('users')
      .doc(uid)
      .collection('addresses')
      .doc(addressId);

    const addrDoc = await addrRef.get();
    if (!addrDoc.exists) {
      return Response.json({ error: 'Address not found' }, { status: 404 });
    }

    if (setAsDefault) {
      await adminDb.collection('users').doc(uid).update({ defaultAddressId: addressId });
    } else {
      // Update allowed fields only
      const allowedFields = ['name', 'phone', 'addressLine1', 'addressLine2', 'city', 'state', 'pincode', 'type'];
      const updateData: any = {};
      allowedFields.forEach((f) => {
        if (fields[f] !== undefined) {
          updateData[f] = fields[f];
        }
      });

      if (Object.keys(updateData).length > 0) {
        await addrRef.update(updateData);
      }
    }

    return Response.json({ success: true });
  } catch (err: any) {
    console.error('[AddressesAPI] PATCH error:', err);
    return Response.json({ error: 'Failed to update address' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const uid = await verifyCustomer();
  if (!uid) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const addressId = searchParams.get('id');
  if (!addressId) {
    return Response.json({ error: 'id required' }, { status: 400 });
  }

  try {
    const addrRef = adminDb
      .collection('users')
      .doc(uid)
      .collection('addresses')
      .doc(addressId);

    const addrDoc = await addrRef.get();
    if (!addrDoc.exists) {
      return Response.json({ error: 'Address not found' }, { status: 404 });
    }

    await addrRef.delete();

    // If deleted was the default address, clear defaultAddressId
    const userRef = adminDb.collection('users').doc(uid);
    const userDoc = await userRef.get();
    if (userDoc.data()?.defaultAddressId === addressId) {
      await userRef.update({ defaultAddressId: null });
    }

    return Response.json({ success: true });
  } catch (err: any) {
    console.error('[AddressesAPI] DELETE error:', err);
    return Response.json({ error: 'Failed to delete address' }, { status: 500 });
  }
}
