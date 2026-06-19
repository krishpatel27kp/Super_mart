import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { NextRequest } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

// Zod schemas for verification
const productBaseSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  slug: z.string().min(1, 'Slug is required'),
  description: z.string().min(1, 'Description is required'),
  brand: z.string().min(1, 'Brand is required'),
  category: z.string().min(1, 'Category is required'),
  price: z.number().min(0, 'Selling Price must be 0 or greater'),
  mrp: z.number().min(1, 'M.R.P must be 1 or greater'),
  stock: z.number().int().min(0, 'Stock must be 0 or greater'),
  rating: z.number().min(0).max(5).default(0),
  reviewCount: z.number().int().min(0).default(0),
  specifications: z.array(z.object({
    key: z.string().min(1),
    value: z.string().min(1)
  })).default([]),
  highlights: z.array(z.string()).default([]),
  images: z.array(z.string()).default([]),
  isVisible: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  deliveryDays: z.number().int().min(0).default(5),
  returnDays: z.number().int().min(0).default(7),
});

const productSchema = productBaseSchema.refine(data => data.price <= data.mrp, {
  message: "Selling price must be less than or equal to M.R.P",
  path: ["price"]
});

// Partial schema for updates
const productPatchSchema = productBaseSchema.partial().refine(data => {
  if (data.price !== undefined && data.mrp !== undefined) {
    return data.price <= data.mrp;
  }
  return true;
}, {
  message: "Selling price must be less than or equal to M.R.P",
  path: ["price"]
});


// ── Verify admin session ───────────────────────────────────────────────────
async function verifyAdmin(request: Request): Promise<boolean> {
  const cookieHeader = request.headers.get('cookie') || '';
  const match = cookieHeader.match(/admin_session=([^;]+)/);
  if (!match?.[1]) return false;
  try {
    const decoded = await adminAuth.verifySessionCookie(match[1], true);
    return decoded.email === process.env.ADMIN_EMAIL;
  } catch {
    return false;
  }
}

// ── GET /api/admin/products — fetch all products (including hidden) ────────
export async function GET(request: NextRequest) {
  if (!(await verifyAdmin(request))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const snap = await adminDb.collection('products').orderBy('createdAt', 'desc').get();
    const products = snap.docs.map(doc => {
      const d = doc.data();
      return {
        id: doc.id,
        ...d,
        createdAt: d.createdAt?.toDate?.()?.toISOString() ?? null,
        updatedAt: d.updatedAt?.toDate?.()?.toISOString() ?? null,
      };
    });
    return Response.json({ products });
  } catch (error: any) {
    console.error('[Admin Products GET]', error?.message);
    return Response.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

// ── POST /api/admin/products — create a new product ────────────────────────
export async function POST(request: NextRequest) {
  if (!(await verifyAdmin(request))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    
    // Parse using Zod
    const validation = productSchema.safeParse(body);
    if (!validation.success) {
      const firstError = validation.error.issues[0]?.message || 'Invalid product data';
      return Response.json({ error: firstError, details: validation.error.format() }, { status: 400 });
    }

    const data = validation.data;
    const docRef = adminDb.collection('products').doc(data.slug);
    
    // Check if slug already exists to prevent overwrite
    const existingSnap = await docRef.get();
    if (existingSnap.exists) {
      return Response.json({ error: 'A product with this URL slug already exists.' }, { status: 400 });
    }

    await docRef.set({
      id: data.slug,
      ...data,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    revalidatePath('/products');
    revalidatePath('/api/products');

    return Response.json({ success: true, id: docRef.id }, { status: 201 });
  } catch (error: any) {
    console.error('[Admin Products POST]', error?.message);
    return Response.json({ error: 'Failed to create product' }, { status: 500 });
  }
}

// ── PATCH /api/admin/products — update existing product ────────────────────
export async function PATCH(request: NextRequest) {
  if (!(await verifyAdmin(request))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { productId, ...fields } = body;

    if (!productId || typeof productId !== 'string') {
      return Response.json({ error: 'productId is required' }, { status: 400 });
    }

    const docRef = adminDb.collection('products').doc(productId);
    const snap = await docRef.get();
    if (!snap.exists) {
      return Response.json({ error: 'Product not found' }, { status: 404 });
    }

    // Parse and validate incoming fields
    const validation = productPatchSchema.safeParse(fields);
    if (!validation.success) {
      const firstError = validation.error.issues[0]?.message || 'Invalid update data';
      return Response.json({ error: firstError, details: validation.error.format() }, { status: 400 });
    }

    const updateData: Record<string, any> = { ...validation.data };

    if (Object.keys(updateData).length === 0 && !('isVisible' in body)) {
      // Allow visibility toggle which might be parsed separately
      if (body.isVisible !== undefined) {
        updateData.isVisible = body.isVisible === true;
      } else {
        return Response.json({ error: 'No valid fields to update' }, { status: 400 });
      }
    }

    updateData.updatedAt = FieldValue.serverTimestamp();
    await docRef.update(updateData);

    revalidatePath('/products');
    revalidatePath('/api/products');

    return Response.json({ success: true });
  } catch (error: any) {
    console.error('[Admin Products PATCH]', error?.message);
    return Response.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

// ── DELETE /api/admin/products — delete a product ──────────────────────────
export async function DELETE(request: NextRequest) {
  if (!(await verifyAdmin(request))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    if (!productId) {
      return Response.json({ error: 'productId is required' }, { status: 400 });
    }

    const docRef = adminDb.collection('products').doc(productId);
    const snap = await docRef.get();
    if (!snap.exists) {
      return Response.json({ error: 'Product not found' }, { status: 404 });
    }

    await docRef.delete();
    revalidatePath('/products');
    revalidatePath('/api/products');
    return Response.json({ success: true });
  } catch (error: any) {
    console.error('[Admin Products DELETE]', error?.message);
    return Response.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
