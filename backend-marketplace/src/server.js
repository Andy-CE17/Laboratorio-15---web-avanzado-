require('dotenv').config({ path: process.env.ENV_FILE || '.env' });
const { secret } = require('./lib/auth');
const sequelize = require('./config/database');
const { Role, User } = require('./models');
const { hashPassword } = require('./lib/auth');
const app = require('./app');
async function start() {
  secret();
  await sequelize.authenticate();
  // Run npm run migrate before starting. sync() only creates missing tables.
  await sequelize.sync();
  await Role.findOrCreate({ where: { nombre: 'CUSTOMER' } });
  const [adminRole] = await Role.findOrCreate({ where: { nombre: 'ADMIN' } });
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    if (process.env.ADMIN_PASSWORD.length < 10) throw new Error('ADMIN_PASSWORD debe tener al menos 10 caracteres');
    await User.findOrCreate({ where: { email: process.env.ADMIN_EMAIL.trim().toLowerCase() }, defaults: { nombre: process.env.ADMIN_NAME || 'Administrador', passwordHash: hashPassword(process.env.ADMIN_PASSWORD), RoleId: adminRole.id } });
  }
  const port = Number(process.env.PORT || 3001);
  app.listen(port, () => console.log(`Servidor en puerto ${port}`));
}
if (require.main === module) start().catch(error => { console.error(error); process.exit(1); });
module.exports = start;
