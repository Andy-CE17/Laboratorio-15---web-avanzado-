require('dotenv').config({ path: process.env.ENV_FILE || '.env' });
const sequelize = require('../src/config/database');
require('../src/models');
(async () => {
  await sequelize.authenticate();
  const qi = sequelize.getQueryInterface();
  const tables = await qi.showAllTables();
  const hasProducts = tables.some(t => String(t).toLowerCase() === 'products');
  if (hasProducts) {
    const columns = await qi.describeTable('products');
    const { DataTypes } = require('sequelize');
    if (!columns.CategoryId) await qi.addColumn('products', 'CategoryId', { type: DataTypes.INTEGER, allowNull: true });
    if (!columns.ImageUrl) await qi.addColumn('products', 'ImageUrl', { type: DataTypes.STRING(2048), allowNull: true });
  }
  await sequelize.sync();
  const { Role } = require('../src/models');
  await Role.findOrCreate({ where: { nombre: 'CUSTOMER' } });
  await Role.findOrCreate({ where: { nombre: 'ADMIN' } });
  console.log('Migración completada');
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => sequelize.close());
