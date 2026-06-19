/**
 * Firebase Admin SDK — SERVER ONLY
 *
 * ⚠️  CRITICAL IMPORT RULES:
 *   - ONLY import this file inside src/app/api/admin/ routes
 *   - NEVER import in client components, public API routes, or src/lib/firestore.ts
 *   - Public routes (orders, products, settings) use the client firestore.ts instead
 *
 * The Admin SDK bypasses all Firestore security rules. It is privileged access.
 */

import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

function getAdminApp(): App {
  // Prevent re-initialisation on hot reload in dev (Next.js module caching)
  if (getApps().length > 0) return getApps()[0];

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      '[firebase-admin] Missing required env vars: ' +
      'FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY'
    );
  }

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

export const adminDb   = getFirestore(getAdminApp());
export const adminAuth = getAuth(getAdminApp());
