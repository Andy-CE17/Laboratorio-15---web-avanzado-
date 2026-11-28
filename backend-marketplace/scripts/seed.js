require('dotenv').config({ path: process.env.ENV_FILE || '.env' });
const sequelize = require('../src/config/database');
const { Category, Product } = require('../src/models');
(async () => {
  await sequelize.authenticate();
  const [technology] = await Category.findOrCreate({ where: { nombre: 'Tecnología' } });
  const [accessories] = await Category.findOrCreate({ where: { nombre: 'Accesorios' } });
  // Los nombres, precios y descripciones proceden de init-1.sql de la guía.
  const examples = [
    { nombre: 'Laptop Lenovo IdeaPad 3', precio: 1599.90, descripcion: 'Laptop básica para estudio y oficina', CategoryId: technology.id },
    { nombre: 'Mouse Logitech M280', precio: 59.90, descripcion: 'Mouse inalámbrico ergonómico', CategoryId: accessories.id },
    { nombre: 'Monitor Samsung 27"', precio: 799.00, descripcion: 'Monitor Full HD de 27 pulgadas', CategoryId: technology.id },
    { nombre: 'Teclado Redragon Kumara K552', precio: 189.50, descripcion: 'Teclado mecánico con iluminación LED', CategoryId: accessories.id },
    { nombre: 'Audífonos Sony WH-CH510', precio: 249.00, descripcion: 'Audífonos inalámbricos con buena autonomía', CategoryId: accessories.id },
  ];
  for (const product of examples) await Product.findOrCreate({ where: { nombre: product.nombre }, defaults: product });
  console.log('Cinco productos de init-1.sql disponibles');
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => sequelize.close());
