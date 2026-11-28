const { Category } = require('../models');
exports.list = async (req, res, next) => {
  try { res.json({ success: true, data: await Category.findAll({ order: [['nombre', 'ASC']] }) }); }
  catch (error) { next(error); }
};
exports.create = async (req, res, next) => {
  try {
    const nombre = String(req.body.nombre || '').trim();
    if (!nombre || nombre.length > 100) return res.status(400).json({ success: false, message: 'Nombre de categoría inválido' });
    res.status(201).json({ success: true, data: await Category.create({ nombre }) });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ success: false, message: 'La categoría ya existe' });
    next(error);
  }
};
