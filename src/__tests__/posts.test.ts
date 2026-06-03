import request from 'supertest';
import app from '../app';
import { users, posts } from '../store';

beforeEach(() => {
  users.clear();
  posts.clear();
});

async function registerAndLogin(overrides: Record<string, string> = {}): Promise<{
  token: string;
  userId: string;
}> {
  const body = { name: 'User', email: 'user@example.com', password: 'secret123', ...overrides };
  const res = await request(app).post('/auth/register').send(body);
  return { token: res.body.data.token, userId: res.body.data.user.id };
}

async function createPost(token: string, authorId: string, overrides = {}) {
  return request(app)
    .post('/posts')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'Hello', body: 'World', authorId, ...overrides });
}

describe('GET /posts', () => {
  it('200 — public, returns empty list', async () => {
    const res = await request(app).get('/posts');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it('200 — filters by authorId', async () => {
    const { token, userId } = await registerAndLogin();
    await createPost(token, userId);

    // Register second user and create their post
    const second = await registerAndLogin({ email: 'other@example.com' });
    await createPost(second.token, second.userId);

    const res = await request(app).get(`/posts?authorId=${userId}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].authorId).toBe(userId);
  });
});

describe('POST /posts', () => {
  it('201 — authenticated user creates post', async () => {
    const { token, userId } = await registerAndLogin();
    const res = await createPost(token, userId);

    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('Hello');
    expect(res.body.data.authorId).toBe(userId);
  });

  it('401 — unauthenticated request rejected', async () => {
    const res = await request(app)
      .post('/posts')
      .send({ title: 'Hello', body: 'World', authorId: 'some-id' });

    expect(res.status).toBe(401);
  });

  it('400 — missing required fields', async () => {
    const { token } = await registerAndLogin();
    const res = await request(app)
      .post('/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Only title' });

    expect(res.status).toBe(400);
  });

  it('404 — authorId is valid UUID but no such user', async () => {
    const { token } = await registerAndLogin();
    const res = await createPost(token, '00000000-0000-0000-0000-000000000000');
    expect(res.status).toBe(404);
  });
});

describe('GET /posts/:id', () => {
  it('200 — public, returns post', async () => {
    const { token, userId } = await registerAndLogin();
    const created = await createPost(token, userId);
    const postId = created.body.data.id;

    const res = await request(app).get(`/posts/${postId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(postId);
  });

  it('404 — nonexistent post', async () => {
    const res = await request(app).get('/posts/nonexistent-id');
    expect(res.status).toBe(404);
  });
});

describe('PATCH /posts/:id', () => {
  it('200 — authenticated user updates post', async () => {
    const { token, userId } = await registerAndLogin();
    const created = await createPost(token, userId);
    const postId = created.body.data.id;

    const res = await request(app)
      .patch(`/posts/${postId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated' });

    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Updated');
  });

  it('401 — no token', async () => {
    const { token, userId } = await registerAndLogin();
    const created = await createPost(token, userId);

    const res = await request(app)
      .patch(`/posts/${created.body.data.id}`)
      .send({ title: 'X' });

    expect(res.status).toBe(401);
  });

  it('404 — nonexistent post', async () => {
    const { token } = await registerAndLogin();
    const res = await request(app)
      .patch('/posts/nonexistent-id')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'X' });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /posts/:id', () => {
  it('403 — non-admin cannot delete', async () => {
    const { token, userId } = await registerAndLogin();
    const created = await createPost(token, userId);

    const res = await request(app)
      .delete(`/posts/${created.body.data.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  it('204 — admin deletes post', async () => {
    const user = await registerAndLogin();
    const admin = await registerAndLogin({ email: 'admin@example.com', role: 'admin' });
    const created = await createPost(user.token, user.userId);

    const res = await request(app)
      .delete(`/posts/${created.body.data.id}`)
      .set('Authorization', `Bearer ${admin.token}`);

    expect(res.status).toBe(204);
  });

  it('404 — nonexistent post', async () => {
    const { token } = await registerAndLogin({ email: 'admin@example.com', role: 'admin' });
    const res = await request(app)
      .delete('/posts/nonexistent-id')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });

  it('401 — no token', async () => {
    const { token, userId } = await registerAndLogin();
    const created = await createPost(token, userId);

    const res = await request(app).delete(`/posts/${created.body.data.id}`);
    expect(res.status).toBe(401);
  });
});
