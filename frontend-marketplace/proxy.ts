import { NextRequest, NextResponse } from 'next/server';
import { API_URL } from './lib/backend';
export async function proxy(req: NextRequest) {
  const token = req.cookies.get('marketplace_session')?.value;
  if (!token) return NextResponse.redirect(new URL('/login', req.url));
  try {
    const response = await fetch(`${API_URL}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (!response.ok) return NextResponse.redirect(new URL('/login', req.url));
    const result = await response.json();
    if (req.nextUrl.pathname.startsWith('/admin') && result.data?.role !== 'ADMIN') return NextResponse.redirect(new URL('/', req.url));
    return NextResponse.next();
  } catch { return NextResponse.redirect(new URL('/login', req.url)); }
}
export const config = { matcher: ['/', '/products/:path*', '/admin/:path*'] };
