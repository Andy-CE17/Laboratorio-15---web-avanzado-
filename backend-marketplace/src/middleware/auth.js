const { verifyToken } = require('../lib/auth');
const { User, Role } = require('../models');
async function authenticate(req, res, next) {
  try {
    const match = /^Bearer (.+)$/i.exec(req.headers.authorization || '');
    const claims = match && verifyToken(match[1]);
    if (!claims) return res.status(401).json({ success: false, message: 'Inicia sesión' });
    const user = await User.findByPk(claims.sub, { include: Role });
    if (!user || user.Role.nombre !== claims.role) return res.status(401).json({ success: false, message: 'Sesión no válida' });
    req.user = user;
    next();
  } catch (error) { next(error); }
}
const requireRole = (role) => (req, res, next) => req.user?.Role?.nombre === role
  ? next() : res.status(403).json({ success: false, message: 'Acceso denegado' });
module.exports = { authenticate, requireRole };
