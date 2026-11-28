export function productImage(nombre: string): string {
  const name = nombre.toLocaleLowerCase('es');
  if (name.includes('laptop') || name.includes('lenovo')) return '/images/laptop-cutout.png';
  if (name.includes('mouse') || name.includes('ratón')) return '/images/mouse-cutout.png';
  if (name.includes('monitor') || name.includes('pantalla')) return '/images/monitor-cutout.png';
  if (name.includes('teclado') || name.includes('keyboard')) return '/images/keyboard-cutout.png';
  if (name.includes('audífono') || name.includes('auricular') || name.includes('headphone')) return '/images/headphones-cutout.png';
  return '/images/laptop-cutout.png';
}
