import type { Metadata } from 'next';
import Footer from '@/components/Footer';
import './globals.css';
export const metadata: Metadata = { title: 'NexoTech | Mini Marketplace', description: 'Catálogo tecnológico y administración de productos del laboratorio 15' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}<Footer /></body></html>;
}
