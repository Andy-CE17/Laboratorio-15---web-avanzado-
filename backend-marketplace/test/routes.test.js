require('dotenv').config({ quiet: true });
const test = require('node:test');
const assert = require('node:assert/strict');
const { signToken, verifyToken, hashPassword, checkPassword } = require('../src/lib/auth');
const { Product, User, Category } = require('../src/models');
const app = require('../src/app');
const original = { findAll: Product.findAll, create: Product.create, findByPk: User.findByPk, categoryFindAll: Category.findAll };
const listener = app.listen(0);
const base = () => `http://127.0.0.1:${listener.address().port}`;
test.after(() => {
  Product.findAll = original.findAll;
  Product.create = original.create;
  User.findByPk = original.findByPk;
  Category.findAll = original.categoryFindAll;
  listener.close();
});
test('password and token round trip', () => {
  const hash = hashPassword('secure-password-123');
  assert.equal(checkPassword('secure-password-123', hash), true);
  assert.equal(checkPassword('wrong', hash), false);
  const token = signToken({ id: 1, Role: { nombre: 'CUSTOMER' } });
  assert.equal(verifyToken(token)?.role, 'CUSTOMER');
  assert.equal(verifyToken(`${token}x`), null);
});
test('product reads are public and writes require ADMIN', async () => {
  Product.findAll = async () => [];
  Product.create = async (data) => ({ id: 9, ...data });
  Category.findAll = async () => [];
  User.findByPk = async (id) => ({ id: Number(id), Role: { nombre: Number(id) === 1 ? 'CUSTOMER' : 'ADMIN' } });
  const get = await fetch(`${base()}/api/products`);
  assert.equal(get.status, 200);
  const body = { nombre: 'Prueba', precio: 10.50, descripcion: '', CategoryId: null, ImageUrl: null };
  const post = (token) => fetch(`${base()}/api/products`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
  assert.equal((await post()).status, 401);
  assert.equal((await post(signToken({ id: 1, Role: { nombre: 'CUSTOMER' } }))).status, 403);
  const adminResponse = await post(signToken({ id: 2, Role: { nombre: 'ADMIN' } }));
  assert.equal(adminResponse.status, 201);
  assert.equal((await adminResponse.json()).data.nombre, 'Prueba');
});
