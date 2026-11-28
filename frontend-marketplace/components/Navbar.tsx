'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
export default function Navbar({ admin = false }: { admin?: boolean }) {
  const router = useRouter();
  async function logout() { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/login'); router.refresh(); }
  return <header className="nav"><Link className="brand" href="/">Mini Marketplace</Link><nav><Link href="/">Productos</Link>{admin && <Link href="/admin">Administrar</Link>}<button onClick={logout}>Salir</button></nav></header>;
}
