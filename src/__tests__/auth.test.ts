import request from 'supertest';
import app from '../app';
import { users } from '../store';

beforeEach(() => {
  users.clear();
});

const VALID_USER = { name: 'Alice', email: 'alice@example.com', password: 'secret123' };

describe('POST /auth/register', () => {
  it('201 — creates user and returns token + user', async () => {
    const res = await request(app).post('/auth/register').send(VALID_USER);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe(VALID_USER.email);
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('400 — rejects missing password', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ name: 'Alice', email: 'alice@example.com' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('400 — rejects short password', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ ...VALID_USER, password: 'short' });

    expect(res.status).toBe(400);
  });

  it('409 — rejects duplicate email', async () => {
    await request(app).post('/auth/register').send(VALID_USER);
    const res = await request(app).post('/auth/register').send(VALID_USER);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_CONFLICT');
  });

  it('201 — role defaults to user', async () => {
    const res = await request(app).post('/auth/register').send(VALID_USER);
    expect(res.body.data.user.role).toBe('user');
  });

  it('201 — accepts admin role', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ ...VALID_USER, role: 'admin' });
    expect(res.body.data.user.role).toBe('admin');
  });
});

describe('POST /auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/auth/register').send(VALID_USER);
  });

  it('200 — returns token + user on valid credentials', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: VALID_USER.email, password: VALID_USER.password });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe(VALID_USER.email);
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('401 — rejects wrong password', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: VALID_USER.email, password: 'wrongpass' });

    expect(res.status).toBe(401);
  });

  it('401 — rejects unknown email', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'nobody@example.com', password: 'secret123' });

    expect(res.status).toBe(401);
  });

  it('400 — rejects missing fields', async () => {
    const res = await request(app).post('/auth/login').send({ email: VALID_USER.email });
    expect(res.status).toBe(400);
  });
});

describe('GET /auth/me', () => {
  let token: string;

  beforeEach(async () => {
    const res = await request(app).post('/auth/register').send(VALID_USER);
    token = res.body.data.token;
  });

  it('200 — returns decoded user payload', async () => {
    const res = await request(app).get('/auth/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe(VALID_USER.email);
    expect(res.body.data.role).toBe('user');
  });

  it('401 — rejects missing token', async () => {
    const res = await request(app).get('/auth/me');
    expect(res.status).toBe(401);
  });

  it('401 — rejects malformed token', async () => {
    const res = await request(app).get('/auth/me').set('Authorization', 'Bearer not.a.token');
    expect(res.status).toBe(401);
  });
});
