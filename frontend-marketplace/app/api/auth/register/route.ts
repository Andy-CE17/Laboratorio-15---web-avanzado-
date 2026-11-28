import { NextRequest, NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
export async function POST(req: NextRequest) {
  const response = await backendFetch('/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: await req.text() });
  const data = await response.json();
  const result = NextResponse.json({ success: data.success, data: data.data?.user, message: data.message }, { status: response.status });
  if (response.ok && data.data?.token) result.cookies.set('marketplace_session', data.data.token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 8 * 3600 });
  return result;
}
