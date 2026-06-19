import { adminAuth } from '@/lib/firebase-admin';
import { NextRequest } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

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

// ── POST /api/admin/upload — upload image to /public/images/uploads/ ────────
export async function POST(request: NextRequest) {
  if (!(await verifyAdmin(request))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const folder = (formData.get('folder') as string) || 'uploads';

    if (!file) {
      return Response.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/avif'];
    if (!allowedTypes.includes(file.type)) {
      return Response.json(
        { error: 'Invalid file type. Only PNG, JPG, WebP, and AVIF are allowed.' },
        { status: 400 }
      );
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return Response.json({ error: 'File too large. Maximum size is 5MB.' }, { status: 400 });
    }

    // Generate unique filename
    const ext = file.name.split('.').pop() || 'png';
    const sanitizedName = file.name
      .replace(/\.[^.]+$/, '')  // remove extension
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const uniqueName = `${sanitizedName}-${Date.now()}.${ext}`;

    // Ensure the upload directory exists
    const safeFolder = folder.replace(/[^a-z0-9-]/g, '');
    const uploadDir = path.join(process.cwd(), 'public', 'images', safeFolder);
    await mkdir(uploadDir, { recursive: true });

    // Write file to disk
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filePath = path.join(uploadDir, uniqueName);
    await writeFile(filePath, buffer);

    // Return the public URL path
    const publicUrl = `/images/${safeFolder}/${uniqueName}`;

    console.log(`[Upload] Saved ${file.name} (${(file.size / 1024).toFixed(1)}KB) → ${publicUrl}`);

    return Response.json({
      success: true,
      url: publicUrl,
      filename: uniqueName,
      size: file.size,
    });
  } catch (error: any) {
    console.error('[Upload] Error:', error?.message);
    return Response.json({ error: 'Upload failed' }, { status: 500 });
  }
}
