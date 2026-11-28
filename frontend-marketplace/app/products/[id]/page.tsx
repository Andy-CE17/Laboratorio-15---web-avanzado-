import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import Navbar from '@/components/Navbar';
import ProductVisual from '@/components/ProductVisual';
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
  return <><Navbar admin={me?.role === 'ADMIN'} /><main className="detail-main"><nav className="breadcrumbs" aria-label="Ruta de navegación"><Link href="/">Catálogo</Link><span> / </span><span>{product?.nombre || 'Producto'}</span></nav>{!product ? <p className="feedback error">No se pudo cargar el producto.</p> : <div className="detail-layout"><ProductVisual product={product} className="detail-image" /><section className="detail-info"><span className="eyebrow">NEXOTECH · COLECCIÓN 2026</span><span className="detail-category">{product.Category?.nombre || 'Tecnología'}</span><h1>{product.nombre}</h1><p className="detail-description">{product.descripcion || 'Descubre los detalles de este producto.'}</p><div className="detail-price-label">PRECIO</div><div className="detail-price">S/ {Number(product.precio).toFixed(2)}</div><Link href="/" className="button detail-button">Seguir explorando <span aria-hidden="true">↗</span></Link><p className="image-disclaimer">Imagen referencial del tipo de producto.</p></section></div>}</main></>;
}
