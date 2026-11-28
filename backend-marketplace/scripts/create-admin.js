require('dotenv').config({ path: process.env.ENV_FILE || '.env' });
const sequelize = require('../src/config/database');
const { User, Role } = require('../src/models');
const { hashPassword } = require('../src/lib/auth');
(async () => {
  const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const nombre = String(process.env.ADMIN_NAME || 'Administrador').trim();
  if (!/^\S+@\S+\.\S+$/.test(email) || !password || password.length < 10) throw new Error('Configura ADMIN_EMAIL y ADMIN_PASSWORD (mínimo 10 caracteres)');
  await sequelize.authenticate();
  const role = await Role.findOne({ where: { nombre: 'ADMIN' } });
  if (!role) throw new Error('Ejecuta npm run migrate primero');
  const existing = await User.unscoped().findOne({ where: { email } });
  if (existing) throw new Error('Ya existe una cuenta con ese correo');
  await User.create({ nombre, email, passwordHash: hashPassword(password), RoleId: role.id });
  console.log('Administrador creado');
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => sequelize.close());
