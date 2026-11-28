import Image from 'next/image';
import Link from 'next/link';
import { cookies } from 'next/headers';
import Navbar from '@/components/Navbar';
import ProductVisual from '@/components/ProductVisual';
import { backendFetch } from '@/lib/backend';
import { ApiResponse, Category, Product, User } from '@/types/product';

export default async function Home({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const selected = category && /^\d+$/.test(category) ? category : '';
  const token = (await cookies()).get('marketplace_session')?.value;
  const [productsResponse, categoriesResponse, meResponse] = await Promise.all([
    backendFetch(`/products${selected ? `?category=${selected}` : ''}`),
    backendFetch('/categories'),
    backendFetch('/auth/me', { headers: { Authorization: `Bearer ${token}` } }),
  ]);
  const products: Product[] = productsResponse.ok ? ((await productsResponse.json()) as ApiResponse<Product[]>).data || [] : [];
  const categories: Category[] = categoriesResponse.ok ? ((await categoriesResponse.json()) as ApiResponse<Category[]>).data || [] : [];
  const me: User | undefined = meResponse.ok ? ((await meResponse.json()) as ApiResponse<User>).data : undefined;
  const active = categories.find(item => String(item.id) === selected);
  return <><Navbar admin={me?.role === 'ADMIN'} /><main className="home-main">
    <section className="hero" aria-labelledby="hero-heading"><div className="hero-orb hero-orb-one" /><div className="hero-orb hero-orb-two" />
      <div className="hero-copy"><span className="eyebrow light">COLECCIÓN 2026 · NEXOTECH</span><h1 id="hero-heading">Tecnología que<br /><em>impulsa tus ideas.</em></h1><p>Encuentra el equipo ideal para estudiar, crear y hacer más cada día. Explora nuestra selección de tecnología.</p><Link className="button button-light" href="#catalogo">Explorar productos <span aria-hidden="true">↗</span></Link><div className="hero-meta"><span className="meta-line" /><span>Tu próximo gran proyecto empieza aquí</span></div></div>
      <div className="hero-visual"><div className="hero-glow" /><Image src="/images/laptop-cutout.png" alt="Laptop abierta, imagen referencial" width={1100} height={1100} priority sizes="(max-width: 800px) 90vw, 50vw" /><span className="hero-spark hero-spark-one">✦</span><span className="hero-spark hero-spark-two">✦</span></div>
    </section>
    <section className="benefits" aria-label="Ventajas de NexoTech"><div><span className="benefit-icon">✦</span><strong>Selección tecnológica</strong><small>Productos para cada proyecto</small></div><div><span className="benefit-icon">▣</span><strong>Detalles claros</strong><small>Información para decidir mejor</small></div><div><span className="benefit-icon">⌘</span><strong>Explora por categoría</strong><small>Encuentra lo que buscas</small></div><div><span className="benefit-icon">◈</span><strong>Catálogo actualizado</strong><small>Gestionado en tiempo real</small></div></section>
    <section id="catalogo" className="catalog-section"><div className="section-top"><div><span className="eyebrow">DESCUBRE TU PRÓXIMO FAVORITO</span><h2>{active ? active.nombre : 'Productos destacados'}</h2><p>Equipos y accesorios para potenciar tu espacio de trabajo.</p></div><span className="product-count">{products.length} {products.length === 1 ? 'producto' : 'productos'}</span></div>
      <div className="category-row"><div className="category-pills"><Link className={!selected ? 'category-pill active' : 'category-pill'} href="/">Todos los productos</Link>{categories.map(item => <Link key={item.id} className={selected === String(item.id) ? 'category-pill active' : 'category-pill'} href={`/?category=${item.id}#catalogo`}>{item.nombre}</Link>)}</div><form className="category-form" method="get"><label htmlFor="category">Filtrar por</label><select id="category" name="category" defaultValue={selected}><option value="">Todas las categorías</option>{categories.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select><button type="submit" aria-label="Aplicar filtro">↗</button></form></div>
      {!productsResponse.ok && <p className="feedback error">No se pudo cargar el catálogo.</p>}
      {productsResponse.ok && products.length === 0 && <p className="feedback">No hay productos en esta categoría.</p>}
      <div className="product-grid">{products.map((product, index) => <article className="product-card" key={product.id}><div className="product-image-wrap"><span className="card-number">{String(index + 1).padStart(2, '0')}</span><ProductVisual product={product} /></div><div className="product-card-body"><span className="product-category">{product.Category?.nombre || 'Tecnología'}</span><h3>{product.nombre}</h3><p className="product-description">{product.descripcion || 'Descubre todos los detalles de este producto.'}</p><div className="product-card-bottom"><strong className="price">S/ {Number(product.precio).toFixed(2)}</strong><Link className="product-arrow" href={`/products/${product.id}`} aria-label={`Ver ${product.nombre}`}>↗</Link></div></div></article>)}</div>
    </section>
    <section className="promo"><div className="promo-copy"><span className="eyebrow light">TU ESPACIO, A TU ESTILO</span><h2>Haz que cada<br />detalle cuente.</h2><p>Accesorios que combinan diseño y tecnología para acompañarte todos los días.</p><Link className="button button-light" href="#catalogo">Ver catálogo <span aria-hidden="true">↗</span></Link></div><div className="promo-visual"><Image src="/images/headphones-cutout.png" alt="Audífonos inalámbricos, imagen referencial" width={1200} height={1100} sizes="(max-width: 700px) 70vw, 36vw" /></div><span className="promo-decoration">NEXO<br />TECH</span></section>
  </main></>;
}
