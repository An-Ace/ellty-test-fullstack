process.env.JWT_SECRET = 'test-secret';

import request from 'supertest';
import { createApp } from '../app';
import { setupInMemoryDb, teardownInMemoryDb } from '../test-helpers';

let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  await setupInMemoryDb();
  app = createApp();
});

afterAll(async () => {
  await teardownInMemoryDb();
});

describe('auth routes', () => {
  test('register creates a user and returns a token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'alice', password: 'secret123' });

    expect(res.status).toBe(201);
    expect(res.body.user.username).toBe('alice');
    expect(typeof res.body.token).toBe('string');
  });

  test('register rejects duplicate username', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'alice', password: 'secret123' });

    expect(res.status).toBe(409);
  });

  test('register rejects invalid input', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'a', password: '123' });

    expect(res.status).toBe(400);
  });

  test('login succeeds with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'alice', password: 'secret123' });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
  });

  test('login fails with wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'alice', password: 'wrong-password' });

    expect(res.status).toBe(401);
  });

  test('me requires auth', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('me returns the authenticated user', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ username: 'alice', password: 'secret123' });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`);

    expect(res.status).toBe(200);
    expect(res.body.user.username).toBe('alice');
  });
});
