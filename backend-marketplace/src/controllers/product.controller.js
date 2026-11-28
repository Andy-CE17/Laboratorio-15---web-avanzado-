const { Product, Category } = require('../models');
const { Op } = require('sequelize');
const validId = (id) => /^\d+$/.test(String(id)) && Number(id) > 0;
function parseProduct(body) {
  const nombre = String(body.nombre || '').trim();
  const rawPrecio = String(body.precio ?? '').trim();
  const precio = Number(rawPrecio);
  const descripcion = body.descripcion == null ? null : String(body.descripcion).trim();
  const ImageUrl = body.ImageUrl == null || body.ImageUrl === '' ? null : String(body.ImageUrl).trim();
  const CategoryId = body.CategoryId == null || body.CategoryId === '' ? null : Number(body.CategoryId);
  if (!nombre || nombre.length > 100 || !Number.isFinite(precio) || precio < 0 || precio > 99999999.99 || !/^\d+(\.\d{1,2})?$/.test(rawPrecio)) return null;
  if (descripcion && descripcion.length > 5000) return null;
  if (ImageUrl && (ImageUrl.length > 2048 || !/^https?:\/\//i.test(ImageUrl))) return null;
  if (CategoryId !== null && (!Number.isInteger(CategoryId) || CategoryId <= 0)) return null;
  return { nombre, precio, descripcion, ImageUrl, CategoryId };
}
exports.getAllProducts = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.category) {
      if (!validId(req.query.category)) return res.status(400).json({ success: false, message: 'Categoría inválida' });
      where.CategoryId = Number(req.query.category);
    }
    if (req.query.q) where.nombre = { [Op.like]: `%${String(req.query.q).slice(0, 100)}%` };
    const products = await Product.findAll({ where, include: [{ model: Category, attributes: ['id', 'nombre'] }], order: [['id', 'DESC']] });
    res.json({ success: true, data: products });
  } catch (error) { next(error); }
};
exports.getProductById = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'ID inválido' });
    const product = await Product.findByPk(req.params.id, { include: [{ model: Category, attributes: ['id', 'nombre'] }] });
    if (!product) return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    res.json({ success: true, data: product });
  } catch (error) { next(error); }
};
exports.createProduct = async (req, res, next) => {
  try {
    const data = parseProduct(req.body);
    if (!data) return res.status(400).json({ success: false, message: 'Datos de producto inválidos' });
    if (data.CategoryId && !await Category.findByPk(data.CategoryId)) return res.status(400).json({ success: false, message: 'Categoría inexistente' });
    const product = await Product.create(data);
    res.status(201).json({ success: true, data: product });
  } catch (error) { next(error); }
};
exports.updateProduct = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'ID inválido' });
    const data = parseProduct(req.body);
    if (!data) return res.status(400).json({ success: false, message: 'Datos de producto inválidos' });
    if (data.CategoryId && !await Category.findByPk(data.CategoryId)) return res.status(400).json({ success: false, message: 'Categoría inexistente' });
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    await product.update(data);
    res.json({ success: true, data: product });
  } catch (error) { next(error); }
};
exports.deleteProduct = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'ID inválido' });
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    await product.destroy();
    res.json({ success: true, message: 'Producto eliminado' });
  } catch (error) { next(error); }
};
