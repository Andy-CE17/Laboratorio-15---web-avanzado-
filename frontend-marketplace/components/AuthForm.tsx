'use client';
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
  return <main className="auth"><div className="panel"><h1>{mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</h1><p className="muted">Accede al catálogo de productos.</p><form className="form" onSubmit={submit}>
    {mode === 'register' && <label>Nombre<input name="nombre" required maxLength={100} /></label>}
    <label>Correo electrónico<input name="email" type="email" required /></label>
    <label>Contraseña<input name="password" type="password" required minLength={mode === 'register' ? 10 : 1} /></label>
    {error && <p className="error" role="alert">{error}</p>}
    <button className="button" disabled={busy}>{busy ? 'Espera...' : mode === 'login' ? 'Ingresar' : 'Registrarse'}</button>
  </form><p>{mode === 'login' ? <>¿No tienes cuenta? <Link href="/register">Regístrate</Link></> : <>¿Ya tienes cuenta? <Link href="/login">Ingresa</Link></>}</p></div></main>;
}
