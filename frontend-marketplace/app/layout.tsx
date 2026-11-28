import type { Metadata } from 'next';
import Footer from '@/components/Footer';
import './globals.css';
export const metadata: Metadata = { title: 'Mini Marketplace', description: 'Catálogo y administración de productos' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}<Footer /></body></html>;
}
