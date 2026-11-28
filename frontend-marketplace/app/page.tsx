/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { cookies } from 'next/headers';
import Navbar from '@/components/Navbar';
import { backendFetch } from '@/lib/backend';
import { ApiResponse, Category, Product, User } from '@/types/product';
export default async function Home({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const token = (await cookies()).get('marketplace_session')?.value;
  const [productsResponse, categoriesResponse, meResponse] = await Promise.all([
    backendFetch(`/products${category && /^\d+$/.test(category) ? `?category=${category}` : ''}`),
    backendFetch('/categories'),
    backendFetch('/auth/me', { headers: { Authorization: `Bearer ${token}` } }),
  ]);
  const products: Product[] = productsResponse.ok ? ((await productsResponse.json()) as ApiResponse<Product[]>).data || [] : [];
  const categories: Category[] = categoriesResponse.ok ? ((await categoriesResponse.json()) as ApiResponse<Category[]>).data || [] : [];
  const me: User | undefined = meResponse.ok ? ((await meResponse.json()) as ApiResponse<User>).data : undefined;
  return <><Navbar admin={me?.role === 'ADMIN'} /><main><h1>Productos</h1><p className="muted">Explora el catálogo por categoría.</p><form className="toolbar" method="get"><label htmlFor="category">Categoría</label><select id="category" name="category" defaultValue={category || ''}><option value="">Todas</option>{categories.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select><button className="button" type="submit">Filtrar</button></form>
    {!productsResponse.ok && <p className="error">No se pudo cargar el catálogo.</p>}
    {productsResponse.ok && products.length === 0 && <p>No hay productos en esta categoría.</p>}
    <div className="grid">{products.map(product => <article className="card" key={product.id}>{product.ImageUrl ? <img src={product.ImageUrl} alt={product.nombre} /> : <div className="placeholder">Sin imagen</div>}<h2>{product.nombre}</h2><p className="muted">{product.Category?.nombre || 'Sin categoría'}</p><p className="price">S/ {Number(product.precio).toFixed(2)}</p><Link className="button" href={`/products/${product.id}`}>Ver producto</Link></article>)}</div>
  </main></>;
}
