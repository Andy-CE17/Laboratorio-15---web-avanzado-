'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
export default function Navbar({ admin = false }: { admin?: boolean }) {
  const router = useRouter();
  async function logout() { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/login'); router.refresh(); }
  return <header className="site-header"><div className="header-inner"><Link className="brand" href="/"><span className="brand-mark">N</span><span>NEXO<span className="brand-accent">TECH</span></span></Link><nav aria-label="Navegación principal"><Link href="/">Catálogo</Link>{admin && <Link href="/admin">Administrar</Link>}</nav><div className="header-actions">{admin && <span className="role-chip">ADMIN</span>}<button className="logout-button" onClick={logout}>Salir <span aria-hidden="true">↗</span></button></div></div></header>;
}
