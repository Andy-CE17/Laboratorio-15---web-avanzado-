const { User, Role } = require('../models');
const { signToken, hashPassword, checkPassword } = require('../lib/auth');
const publicUser = (user) => ({ id: user.id, nombre: user.nombre, email: user.email, role: user.Role.nombre });
exports.register = async (req, res, next) => {
  try {
    const nombre = String(req.body.nombre || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = req.body.password;
    if (!nombre || nombre.length > 100 || !/^\S+@\S+\.\S+$/.test(email) || email.length > 255 || typeof password !== 'string' || password.length < 10 || password.length > 128) {
      return res.status(400).json({ success: false, message: 'Nombre, correo y contraseña de 10 a 128 caracteres son obligatorios' });
    }
    const role = await Role.findOne({ where: { nombre: 'CUSTOMER' } });
    const user = await User.create({ nombre, email, passwordHash: hashPassword(password), RoleId: role.id });
    user.Role = role;
    res.status(201).json({ success: true, data: { user: publicUser(user), token: signToken(user) } });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ success: false, message: 'Correo ya registrado' });
    next(error);
  }
};
exports.login = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = req.body.password;
    if (!email || typeof password !== 'string') return res.status(400).json({ success: false, message: 'Credenciales inválidas' });
    const user = await User.unscoped().findOne({ where: { email }, include: Role });
    if (!user || !checkPassword(password, user.passwordHash)) return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
    res.json({ success: true, data: { user: publicUser(user), token: signToken(user) } });
  } catch (error) { next(error); }
};
exports.me = (req, res) => res.json({ success: true, data: publicUser(req.user) });
