import { NextRequest, NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
async function forward(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  if (!['products', 'categories'].includes(path[0]) || path.length > 2 || (path[1] && !/^\d+$/.test(path[1]))) return NextResponse.json({ success: false }, { status: 404 });
  const target = `/${path.join('/')}${req.nextUrl.search}`;
  const token = req.cookies.get('marketplace_session')?.value;
  const response = await backendFetch(target, {
    method: req.method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(req.method !== 'GET' ? { 'Content-Type': 'application/json' } : {}) },
    ...(req.method !== 'GET' ? { body: await req.text() } : {}),
  });
  return new NextResponse(await response.text(), { status: response.status, headers: { 'Content-Type': 'application/json' } });
}
export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const DELETE = forward;
