const { Sequelize } = require('sequelize');
require('dotenv').config({ path: process.env.ENV_FILE || '.env' });

// En Render, DATABASE_URL debe contener MYSQL_PUBLIC_URL de Railway.
// Para desarrollo local también se admiten las variables DB_* individuales.
const url = process.env.DATABASE_URL || process.env.MYSQL_PUBLIC_URL;
let config;
if (url) {
  const parsed = new URL(url);
  if (!['mysql:', 'mysql2:'].includes(parsed.protocol)) throw new Error('DATABASE_URL debe ser una URL de MySQL');
  config = {
    database: decodeURIComponent(parsed.pathname.replace(/^\//, '')),
    username: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    host: parsed.hostname,
    port: Number(parsed.port || 3306),
  };
} else {
  config = {
    database: process.env.DB_NAME,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
  };
}
if (!config.database || !config.username || !config.password || !config.host || !Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
  throw new Error('Configura DATABASE_URL o DB_HOST, DB_PORT, DB_NAME, DB_USER y DB_PASSWORD correctamente');
}
const sequelize = new Sequelize(config.database, config.username, config.password, {
  host: config.host,
  port: config.port,
  dialect: 'mysql',
  dialectOptions: { connectTimeout: 10000, ...(process.env.DB_SSL === 'true' ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {}) },
  logging: false,
  pool: { max: 5, min: 0, acquire: 15000, idle: 10000 },
});
module.exports = sequelize;
