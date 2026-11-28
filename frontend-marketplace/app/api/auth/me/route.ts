import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
export async function GET() {
  const token = (await cookies()).get('marketplace_session')?.value;
  if (!token) return NextResponse.json({ success: false }, { status: 401 });
  const response = await backendFetch('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
  return NextResponse.json(await response.json(), { status: response.status });
}
