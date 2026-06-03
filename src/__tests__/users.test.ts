import request from 'supertest';
import app from '../app';
import { users, posts } from '../store';

beforeEach(() => {
  users.clear();
  posts.clear();
});

async function registerAndLogin(
  overrides: Record<string, string> = {}
): Promise<{ token: string; userId: string }> {
  const body = { name: 'User', email: 'user@example.com', password: 'secret123', ...overrides };
  const res = await request(app).post('/auth/register').send(body);
  return { token: res.body.data.token, userId: res.body.data.user.id };
}

describe('GET /users', () => {
  it('401 — no token', async () => {
    const res = await request(app).get('/users');
    expect(res.status).toBe(401);
  });

  it('200 — returns list of users', async () => {
    const { token } = await registerAndLogin();
    const res = await request(app).get('/users').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data[0].passwordHash).toBeUndefined();
  });
});

describe('POST /users', () => {
  it('403 — non-admin cannot create user', async () => {
    const { token } = await registerAndLogin();
    const res = await request(app)
      .post('/users')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Bob', email: 'bob@example.com', password: 'secret123' });

    expect(res.status).toBe(403);
  });

  it('201 — admin creates user', async () => {
    const { token } = await registerAndLogin({ role: 'admin' });
    const res = await request(app)
      .post('/users')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Bob', email: 'bob@example.com', password: 'secret123' });

    expect(res.status).toBe(201);
    expect(res.body.data.email).toBe('bob@example.com');
    expect(res.body.data.passwordHash).toBeUndefined();
  });

  it('401 — no token', async () => {
    const res = await request(app)
      .post('/users')
      .send({ name: 'Bob', email: 'bob@example.com', password: 'secret123' });
    expect(res.status).toBe(401);
  });

  it('400 — missing required fields', async () => {
    const { token } = await registerAndLogin({ role: 'admin' });
    const res = await request(app)
      .post('/users')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Bob' });

    expect(res.status).toBe(400);
  });
});

describe('GET /users/:id', () => {
  it('200 — returns user by id', async () => {
    const { token, userId } = await registerAndLogin();
    const res = await request(app)
      .get(`/users/${userId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(userId);
    expect(res.body.data.passwordHash).toBeUndefined();
  });

  it('404 — unknown user', async () => {
    const { token } = await registerAndLogin();
    const res = await request(app)
      .get('/users/nonexistent-id')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('USER_NOT_FOUND');
  });

  it('401 — no token', async () => {
    const { userId } = await registerAndLogin();
    const res = await request(app).get(`/users/${userId}`);
    expect(res.status).toBe(401);
  });
});

describe('PATCH /users/:id', () => {
  it('200 — updates user fields', async () => {
    const { token, userId } = await registerAndLogin();
    const res = await request(app)
      .patch(`/users/${userId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated Name' });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Updated Name');
  });

  it('400 — empty body rejected', async () => {
    const { token, userId } = await registerAndLogin();
    const res = await request(app)
      .patch(`/users/${userId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(400);
  });

  it('401 — no token', async () => {
    const { userId } = await registerAndLogin();
    const res = await request(app).patch(`/users/${userId}`).send({ name: 'X' });
    expect(res.status).toBe(401);
  });
});

describe('DELETE /users/:id', () => {
  it('403 — non-admin cannot delete', async () => {
    const { token, userId } = await registerAndLogin();
    const res = await request(app)
      .delete(`/users/${userId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  it('204 — admin deletes user', async () => {
    const { token } = await registerAndLogin({ email: 'admin@example.com', role: 'admin' });
    // Create a second user to delete
    const createRes = await request(app)
      .post('/auth/register')
      .send({ name: 'ToDelete', email: 'delete@example.com', password: 'secret123' });
    const targetId = createRes.body.data.user.id;

    const res = await request(app)
      .delete(`/users/${targetId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);
  });

  it('404 — deleting nonexistent user', async () => {
    const { token } = await registerAndLogin({ email: 'admin@example.com', role: 'admin' });
    const res = await request(app)
      .delete('/users/nonexistent-id')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });
});
