/* eslint-disable @next/next/no-img-element */
import Image from 'next/image';
import { productImage } from '@/lib/product-images';
import { Product } from '@/types/product';

export default function ProductVisual({ product, className = '' }: { product: Pick<Product, 'nombre' | 'ImageUrl'>; className?: string }) {
  const fallback = productImage(product.nombre);
  return <div className={`product-visual ${className}`}>
    {product.ImageUrl ? <img src={product.ImageUrl} alt={`Imagen referencial de ${product.nombre}`} loading="lazy" /> : <Image src={fallback} alt={`Imagen referencial de ${product.nombre}`} width={900} height={900} sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 25vw" />}
  </div>;
}
