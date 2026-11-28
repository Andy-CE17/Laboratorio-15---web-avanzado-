'use client';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import Navbar from './Navbar';
import ProductVisual from './ProductVisual';
import { ApiResponse, Category, Product } from '@/types/product';
type Form = { nombre: string; precio: string; descripcion: string; CategoryId: string; ImageUrl: string };
const empty: Form = { nombre: '', precio: '', descripcion: '', CategoryId: '', ImageUrl: '' };
export default function AdminPanel() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<Form>(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newCategory, setNewCategory] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([fetch('/api/backend/products'), fetch('/api/backend/categories')]);
      if (!p.ok || !c.ok) throw new Error('No se pudieron cargar los datos');
      setProducts(((await p.json()) as ApiResponse<Product[]>).data || []);
      setCategories(((await c.json()) as ApiResponse<Category[]>).data || []);
    } catch (e) { setError(e instanceof Error ? e.message : 'Error de conexión'); }
  }, []);
  useEffect(() => { const timer = setTimeout(() => { void load(); }, 0); return () => clearTimeout(timer); }, [load]);
  async function save(event: FormEvent) {
    event.preventDefault(); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/backend/products${editingId ? `/${editingId}` : ''}`, { method: editingId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, precio: Number(form.precio), CategoryId: form.CategoryId ? Number(form.CategoryId) : null, ImageUrl: form.ImageUrl || null }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'No se pudo guardar');
      setForm(empty); setEditingId(null); setMessage('Producto guardado'); await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Error de conexión'); }
  }
  async function addCategory(event: FormEvent) {
    event.preventDefault(); setError('');
    try {
      const response = await fetch('/api/backend/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: newCategory }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'No se pudo crear la categoría');
      setNewCategory(''); setMessage('Categoría creada'); await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Error de conexión'); }
  }
  async function remove(id: number) {
    if (!window.confirm('¿Eliminar este producto?')) return;
    setError(''); setMessage('');
    try {
      const response = await fetch(`/api/backend/products/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error(((await response.json()) as ApiResponse<unknown>).message || 'No se pudo eliminar');
      setMessage('Producto eliminado'); await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Error de conexión'); }
  }
  function edit(product: Product) {
    setEditingId(product.id);
    setForm({ nombre: product.nombre, precio: String(product.precio), descripcion: product.descripcion || '', CategoryId: product.CategoryId ? String(product.CategoryId) : '', ImageUrl: product.ImageUrl || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  return <><Navbar admin /><main className="admin-main"><span className="eyebrow">PANEL DE CONTROL</span><h1>Administración</h1><p className="admin-lead">Gestiona el catálogo de NexoTech desde un solo lugar.</p><div className="admin-stats"><div className="admin-stat"><strong>{products.length}</strong><span>Productos activos</span></div><div className="admin-stat"><strong>{categories.length}</strong><span>Categorías</span></div><div className="admin-stat"><strong>01</strong><span>Panel de gestión</span></div></div>{error && <p role="alert" className="feedback error">{error}</p>}{message && <p className="feedback success">{message}</p>}
    <div className="admin-grid"><section className="panel"><h2>{editingId ? 'Editar producto' : 'Nuevo producto'}</h2><form className="form" onSubmit={save}>
      <label>Nombre<input required maxLength={100} value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} /></label>
      <label>Precio<input required min="0" step="0.01" type="number" value={form.precio} onChange={e => setForm({ ...form, precio: e.target.value })} /></label>
      <label>Descripción<textarea value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} /></label>
      <label>Categoría<select value={form.CategoryId} onChange={e => setForm({ ...form, CategoryId: e.target.value })}><option value="">Sin categoría</option>{categories.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
      <label>URL de imagen<input type="url" value={form.ImageUrl} onChange={e => setForm({ ...form, ImageUrl: e.target.value })} /></label>
      <div className="actions"><button className="button">{editingId ? 'Actualizar' : 'Crear'}</button>{editingId && <button className="button secondary" type="button" onClick={() => { setEditingId(null); setForm(empty); }}>Cancelar</button>}</div>
    </form></section><section className="panel"><h2>Nueva categoría</h2><form className="form" onSubmit={addCategory}><label>Nombre<input required maxLength={100} value={newCategory} onChange={e => setNewCategory(e.target.value)} /></label><button className="button">Agregar</button></form></section></div>
    <section className="panel"><h2>Productos del catálogo</h2><div className="table-wrap"><table><thead><tr><th>Producto</th><th>Precio</th><th>Categoría</th><th>Acciones</th></tr></thead><tbody>{products.map(p => <tr key={p.id}><td><div className="table-product"><ProductVisual product={p} />{p.nombre}</div></td><td>S/ {Number(p.precio).toFixed(2)}</td><td>{p.Category?.nombre || '—'}</td><td><div className="actions"><button className="table-action" onClick={() => edit(p)}>Editar</button><button className="table-action danger" onClick={() => remove(p.id)}>Eliminar</button></div></td></tr>)}</tbody></table></div>{products.length === 0 && <p>No hay productos.</p>}</section>
  </main></>;
}
