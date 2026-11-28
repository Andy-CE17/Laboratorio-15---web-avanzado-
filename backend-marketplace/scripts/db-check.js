require('dotenv').config({ path: process.env.ENV_FILE || '.env' });
const dns = require('node:dns').promises;
const net = require('node:net');
const sequelize = require('../src/config/database');
const host = sequelize.config.host;
const port = Number(sequelize.config.port);
function tcpCheck() {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port, timeout: 8000 });
    socket.once('connect', () => { socket.destroy(); resolve('OK'); });
    socket.once('timeout', () => { socket.destroy(); resolve('TIMEOUT'); });
    socket.once('error', (error) => resolve(error.code || 'ERROR'));
  });
}
(async () => {
  console.log(`Destino: ${host}:${port}`);
  try { const address = await dns.lookup(host); console.log(`DNS: OK (${address.family === 4 ? 'IPv4' : 'IPv6'})`); }
  catch (error) { console.log(`DNS: ${error.code}`); process.exitCode = 1; return; }
  const tcp = await tcpCheck(); console.log(`TCP: ${tcp}`);
  if (tcp !== 'OK') { process.exitCode = 1; return; }
  try { await sequelize.authenticate(); console.log('Autenticación MySQL: OK'); }
  catch (error) { console.log(`Autenticación MySQL: ${error.parent?.code || error.original?.code || error.name}`); process.exitCode = 1; }
  finally { await sequelize.close(); }
})();
