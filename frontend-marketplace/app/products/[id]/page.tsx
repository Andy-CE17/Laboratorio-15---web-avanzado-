/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import Navbar from '@/components/Navbar';
import { backendFetch } from '@/lib/backend';
import { ApiResponse, Product, User } from '@/types/product';
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const token = (await cookies()).get('marketplace_session')?.value;
  const [response, meResponse] = await Promise.all([backendFetch(`/products/${id}`), backendFetch('/auth/me', { headers: { Authorization: `Bearer ${token}` } })]);
  if (response.status === 404) notFound();
  const product = response.ok ? ((await response.json()) as ApiResponse<Product>).data : undefined;
  const me: User | undefined = meResponse.ok ? ((await meResponse.json()) as ApiResponse<User>).data : undefined;
  return <><Navbar admin={me?.role === 'ADMIN'} /><main><Link href="/">← Volver al catálogo</Link>{!product ? <p className="error">No se pudo cargar el producto.</p> : <div className="panel" style={{ marginTop: 20 }}>{product.ImageUrl && <img src={product.ImageUrl} alt={product.nombre} style={{ maxWidth: 500, width: '100%', borderRadius: 8 }} />}<h1>{product.nombre}</h1><p className="muted">{product.Category?.nombre || 'Sin categoría'}</p><p className="price">S/ {Number(product.precio).toFixed(2)}</p><p>{product.descripcion || 'Sin descripción.'}</p></div>}</main></>;
}
