process.env.JWT_SECRET = 'test-secret';

import request from 'supertest';
import { createApp } from '../app';
import { setupInMemoryDb, teardownInMemoryDb } from '../test-helpers';

let app: ReturnType<typeof createApp>;
let token: string;

beforeAll(async () => {
  await setupInMemoryDb();
  app = createApp();
  const reg = await request(app)
    .post('/api/auth/register')
    .send({ username: 'bob', password: 'secret123' });
  token = reg.body.token;
});

afterAll(async () => {
  await teardownInMemoryDb();
});

describe('posts routes', () => {
  test('GET /api/posts returns empty list initially', async () => {
    const res = await request(app).get('/api/posts');
    expect(res.status).toBe(200);
    expect(res.body.nodes).toEqual([]);
  });

  test('creating a starting number requires auth', async () => {
    const res = await request(app).post('/api/posts').send({ operand: 10 });
    expect(res.status).toBe(401);
  });

  test('creates a starting number', async () => {
    const res = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ operand: 10 });

    expect(res.status).toBe(201);
    expect(typeof res.body.id).toBe('number');
  });

  test('adds operations and computes correct values', async () => {
    const start = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ operand: 5 });

    const add = await request(app)
      .post(`/api/posts/${start.body.id}/operations`)
      .set('Authorization', `Bearer ${token}`)
      .send({ operation: '+', operand: 3 });

    expect(add.status).toBe(201);
    expect(add.body.value).toBe(8);

    const mul = await request(app)
      .post(`/api/posts/${add.body.id}/operations`)
      .set('Authorization', `Bearer ${token}`)
      .send({ operation: '*', operand: 2 });

    expect(mul.body.value).toBe(16);
  });

  test('rejects division by zero', async () => {
    const start = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ operand: 100 });

    const res = await request(app)
      .post(`/api/posts/${start.body.id}/operations`)
      .set('Authorization', `Bearer ${token}`)
      .send({ operation: '/', operand: 0 });

    expect(res.status).toBe(400);
  });

  test('rejects unknown parent', async () => {
    const res = await request(app)
      .post('/api/posts/999999/operations')
      .set('Authorization', `Bearer ${token}`)
      .send({ operation: '+', operand: 1 });

    expect(res.status).toBe(404);
  });

  test('rejects invalid operation', async () => {
    const start = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ operand: 1 });

    const res = await request(app)
      .post(`/api/posts/${start.body.id}/operations`)
      .set('Authorization', `Bearer ${token}`)
      .send({ operation: '%', operand: 2 });

    expect(res.status).toBe(400);
  });

  test('GET /api/posts returns all created nodes with usernames', async () => {
    const res = await request(app).get('/api/posts');
    expect(res.status).toBe(200);
    expect(res.body.nodes.length).toBeGreaterThan(0);
    expect(res.body.nodes[0]).toHaveProperty('username', 'bob');
  });
});
