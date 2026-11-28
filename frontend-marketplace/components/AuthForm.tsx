'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const body = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch(`/api/auth/${mode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) { setError(result.message || 'No se pudo completar la solicitud'); return; }
      router.push(result.data?.role === 'ADMIN' ? '/admin' : '/'); router.refresh();
    } catch { setError('No se pudo conectar con el servidor'); }
    finally { setBusy(false); }
  }
  const login = mode === 'login';
  return <main className="auth-page"><div className="auth-shell">
    <aside className="auth-showcase"><div className="auth-orb auth-orb-one" /><div className="auth-orb auth-orb-two" /><Link className="brand auth-brand" href="/"><span className="brand-mark">N</span><span>NEXO<span className="brand-accent">TECH</span></span></Link><div className="auth-art"><Image src={login ? '/images/laptop-cutout.png' : '/images/headphones-cutout.png'} alt={login ? 'Laptop abierta, imagen referencial' : 'Audífonos, imagen referencial'} width={1100} height={1100} priority sizes="(max-width: 850px) 80vw, 45vw" /></div><div className="auth-showcase-copy"><span className="eyebrow light">BIENVENIDO A NEXOTECH</span><h2>{login ? <>Tu mundo digital<br />empieza aquí.</> : <>Una nueva forma<br />de explorar tecnología.</>}</h2><p>Descubre productos para crear, estudiar y llevar tus ideas más lejos.</p><div className="auth-dots"><span /><span /><span /></div></div></aside>
    <section className="auth-content"><Link className="auth-back" href="/">← Volver al catálogo</Link><div className="auth-form-area"><div className="auth-icon">✦</div><span className="eyebrow">TU ESPACIO NEXOTECH</span><h1>{login ? 'Bienvenido de nuevo' : 'Crea tu cuenta'}</h1><p className="auth-subtitle">{login ? 'Ingresa tus datos para continuar explorando.' : 'Regístrate y descubre nuestro catálogo de tecnología.'}</p><form className="auth-form" onSubmit={submit}>
      {!login && <label htmlFor="nombre">Nombre completo<input id="nombre" name="nombre" autoComplete="name" placeholder="Tu nombre" required maxLength={100} /></label>}
      <label htmlFor="email">Correo electrónico<input id="email" name="email" type="email" autoComplete="email" placeholder="nombre@correo.com" required /></label>
      <label htmlFor="password">Contraseña<input id="password" name="password" type="password" autoComplete={login ? 'current-password' : 'new-password'} placeholder="Ingresa tu contraseña" required minLength={login ? 1 : 10} /></label>
      {!login && <small className="password-help">Usa al menos 10 caracteres.</small>}
      {error && <p className="feedback error" role="alert">{error}</p>}
      <button className="button auth-submit" disabled={busy}>{busy ? 'Espera un momento...' : login ? 'Iniciar sesión' : 'Crear cuenta'} <span aria-hidden="true">↗</span></button>
    </form><p className="auth-switch">{login ? <>¿Aún no tienes cuenta? <Link href="/register">Regístrate aquí</Link></> : <>¿Ya tienes una cuenta? <Link href="/login">Inicia sesión</Link></>}</p></div><div className="auth-footnote">© 2026 NexoTech · Laboratorio 15</div></section>
  </div></main>;
}
