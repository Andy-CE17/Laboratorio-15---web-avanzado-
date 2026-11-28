const crypto = require('node:crypto');

const secret = () => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET debe tener al menos 32 caracteres');
  return process.env.JWT_SECRET;
};
const b64 = (value) => Buffer.from(value).toString('base64url');
const mac = (value) => crypto.createHmac('sha256', secret()).update(value).digest('base64url');
function signToken(user) {
  const payload = { sub: String(user.id), role: user.Role.nombre, exp: Math.floor(Date.now() / 1000) + 8 * 3600 };
  const input = `${b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))}.${b64(JSON.stringify(payload))}`;
  return `${input}.${mac(input)}`;
}
function verifyToken(token) {
  if (typeof token !== 'string' || token.length > 4096) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const input = `${parts[0]}.${parts[1]}`;
  const expected = Buffer.from(mac(input));
  const actual = Buffer.from(parts[2]);
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return null;
  try {
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    if (header.alg !== 'HS256' || !Number.isInteger(payload.exp) || payload.exp <= Date.now() / 1000) return null;
    if (!/^\d+$/.test(payload.sub) || !['CUSTOMER', 'ADMIN'].includes(payload.role)) return null;
    return payload;
  } catch { return null; }
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}
function checkPassword(password, stored) {
  const [method, salt, hash] = (stored || '').split(':');
  if (method !== 'scrypt' || !salt || !hash) return false;
  const expected = Buffer.from(hash, 'hex');
  const actual = crypto.scryptSync(password, salt, expected.length);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}
module.exports = { signToken, verifyToken, hashPassword, checkPassword, secret };
