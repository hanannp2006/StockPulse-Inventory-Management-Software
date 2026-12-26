import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { Product } from '../src/models/Product.js';
import { StockMovement } from '../src/models/StockMovement.js';

let mongoServer;
let authToken;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    StockMovement.deleteMany({}),
  ]);

  const res = await request(app).post('/api/auth/register').send({
    name: 'Test Manager',
    email: 'manager@stockpulse.dev',
    password: 'password123',
  });
  authToken = res.body.token;
});

describe('StockPulse API', () => {
  it('returns health status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('rejects duplicate email registration and invalid credentials', async () => {
    const dup = await request(app).post('/api/auth/register').send({
      name: 'Another User',
      email: 'manager@stockpulse.dev',
      password: 'password123',
    });
    assert.equal(dup.status, 409);

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'manager@stockpulse.dev',
      password: 'wrongpassword',
    });
    assert.equal(badLogin.status, 401);

    const unauth = await request(app).get('/api/products');
    assert.equal(unauth.status, 401);
  });

  it('validates product creation and rejects duplicate SKU', async () => {
    const invalid = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ sku: '', name: 'Cable', category: 'Accessories', quantity: -5, unitPrice: 10 });
    assert.equal(invalid.status, 400);
    assert.ok(Array.isArray(invalid.body.details));

    const created = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        sku: 'usb-c-01',
        name: 'USB-C Hub',
        category: 'Accessories',
        quantity: 12,
        minStock: 5,
        unitPrice: 25,
        supplier: 'Anker',
      });
    assert.equal(created.status, 201);
    assert.equal(created.body.product.sku, 'USB-C-01');

    const dupSku = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        sku: 'USB-C-01',
        name: 'Duplicate Hub',
        category: 'Accessories',
        quantity: 3,
        minStock: 2,
        unitPrice: 20,
      });
    assert.equal(dupSku.status, 409);
  });

  it('adjusts stock, prevents negative stock, and tracks movement history', async () => {
    const created = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        sku: 'KB-100',
        name: 'Mechanical Keyboard',
        category: 'Peripherals',
        quantity: 10,
        minStock: 4,
        unitPrice: 80,
      });
    const productId = created.body.product._id;

    // Attempt to remove more than available
    const overOut = await request(app)
      .post(`/api/products/${productId}/adjust`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ type: 'OUT', quantity: 15, note: 'Bulk order' });
    assert.equal(overOut.status, 400);

    // Valid stock-out leaving low stock (3 <= minStock 4)
    const validOut = await request(app)
      .post(`/api/products/${productId}/adjust`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ type: 'OUT', quantity: 7, note: 'Order #1042' });
    assert.equal(validOut.status, 200);
    assert.equal(validOut.body.product.quantity, 3);

    // Verify movement history (initial IN + OUT)
    const history = await request(app)
      .get(`/api/products/${productId}/movements`)
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(history.status, 200);
    assert.equal(history.body.movements.length, 2);
    assert.equal(history.body.movements[0].type, 'OUT');
    assert.equal(history.body.movements[0].newQty, 3);

    // Verify global movements endpoint with type filter
    const allMovements = await request(app)
      .get('/api/products/movements?type=OUT')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(allMovements.status, 200);
    assert.equal(allMovements.body.movements.length, 1);
    assert.equal(allMovements.body.movements[0].product.sku, 'KB-100');

    // Verify dashboard stats reflect low stock and value
    const stats = await request(app)
      .get('/api/products/stats')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(stats.status, 200);
    assert.equal(stats.body.stats.totalSKUs, 1);
    assert.equal(stats.body.stats.totalUnits, 3);
    assert.equal(stats.body.stats.totalValue, 240);
    assert.equal(stats.body.stats.lowStockCount, 1);
  });

  it('filters products by status and deletes product cleanly', async () => {
    await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ sku: 'MON-01', name: '4K Monitor', category: 'Displays', quantity: 0, minStock: 2, unitPrice: 300 });

    const p2 = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ sku: 'MSE-01', name: 'Wireless Mouse', category: 'Peripherals', quantity: 20, minStock: 5, unitPrice: 40 });

    const outOfStock = await request(app)
      .get('/api/products?status=out_of_stock')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(outOfStock.status, 200);
    assert.equal(outOfStock.body.products.length, 1);
    assert.equal(outOfStock.body.products[0].sku, 'MON-01');

    const del = await request(app)
      .delete(`/api/products/${p2.body.product._id}`)
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(del.status, 200);
  });

  it('updates a product partially and rejects empty PUT payloads', async () => {
    const created = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        sku: 'CAM-01',
        name: 'DSLR Camera',
        category: 'Electronics',
        quantity: 6,
        minStock: 2,
        unitPrice: 45000,
      });
    const id = created.body.product._id;

    const emptyUpdate = await request(app)
      .put(`/api/products/${id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({});
    assert.equal(emptyUpdate.status, 400);

    const updated = await request(app)
      .put(`/api/products/${id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ unitPrice: 42500, supplier: 'Canon India' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.product.unitPrice, 42500);
    assert.equal(updated.body.product.supplier, 'Canon India');
    assert.equal(updated.body.product.name, 'DSLR Camera');
  });
});
