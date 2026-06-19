import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export async function POST(_request: NextRequest) {
  try {
    const cookieStore = await cookies();
    cookieStore.delete('admin_session');
    return Response.json({ success: true });
  } catch (error) {
    console.error('[Admin Auth] Logout error:', error);
    return Response.json({ error: 'Logout failed' }, { status: 500 });
  }
}
