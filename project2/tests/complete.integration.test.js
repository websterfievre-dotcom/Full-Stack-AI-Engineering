import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { pool } from '../src/config/dbConnect.js';
import { initializeDatabase } from '../src/config/initDb.js';

describe('MiniBlog complete REST flow', () => {
  const email = `flow-${Date.now()}@example.com`;
  let authorId, postId, commentId;
  beforeAll(async () => { await initializeDatabase(); });
  afterAll(async () => {
    if (authorId) await pool.query('DELETE FROM authors WHERE id=$1', [authorId]);
    await pool.end();
  });

  it('creates, reads, lists and updates author', async () => {
    const created = await request(app).post('/authors').send({ name: '  Flow Author  ', email, bio: 'old' });
    expect(created.status).toBe(201);
    authorId = created.body.id;
    expect(created.body.name).toBe('Flow Author');
    const read = await request(app).get(`/authors/${authorId}`);
    expect(read.status).toBe(200);
    expect(read.body.email).toBe(email);
    const listed = await request(app).get('/authors');
    expect(listed.body.some(a => a.id === authorId)).toBe(true);
    const update = await request(app).put(`/authors/${authorId}`).send({ bio: null, name: 'Updated' });
    expect(update.status).toBe(200);
    expect(update.body.bio).toBeNull();
    expect(update.body.name).toBe('Updated');
    const duplicate = await request(app).post('/authors').send({ name: 'Duplicate', email: email.toUpperCase() });
    expect(duplicate.status).toBe(400);
  });

  it('creates, lists, reads and updates post, including posts by author', async () => {
    const created = await request(app).post('/posts').send({ title: 'Hello', content: "It's SQL-safe", author_id: authorId });
    expect(created.status).toBe(201);
    postId = created.body.id;
    const read = await request(app).get(`/posts/${postId}`);
    expect(read.status).toBe(200);
    expect(read.body.content).toBe("It's SQL-safe");
    expect((await request(app).get('/posts')).body.some(p => p.id === postId)).toBe(true);
    const byAuthor = await request(app).get(`/posts/author/${authorId}`);
    expect(byAuthor.status).toBe(200);
    expect(byAuthor.body.author.id).toBe(authorId);
    expect(byAuthor.body.posts.some(p => p.id === postId)).toBe(true);
    const updated = await request(app).put(`/posts/${postId}`).send({ published: true });
    expect(updated.status).toBe(200);
    expect(updated.body.published).toBe(true);
  });

  it('rejects invalid fields, IDs, JSON and unknown references', async () => {
    expect((await request(app).post('/authors').send({ name: '   ', email: 'x@example.com' })).status).toBe(400);
    expect((await request(app).post('/authors').send({ name: 'Name', email: 'invalid' })).status).toBe(400);
    expect((await request(app).get('/authors/0')).status).toBe(400);
    expect((await request(app).get('/posts/2147483648')).status).toBe(400);
    expect((await request(app).post('/posts').send({ title: ' ', content: 'Text', author_id: authorId })).status).toBe(400);
    expect((await request(app).post('/posts').send({ title: 'Good', content: 'Text', author_id: 2147483647 })).status).toBe(400);
    expect((await request(app).post('/authors').set('Content-Type','application/json').send('{')).status).toBe(400);
    expect((await request(app).get('/unknown')).status).toBe(404);
  });

  it('creates and lists comments and rejects bad foreign keys', async () => {
    const c = await request(app).post('/comments').send({ post_id: postId, author_id: authorId, content: 'Great post' });
    expect(c.status).toBe(201);
    commentId = c.body.id;
    expect((await request(app).get('/comments')).body.some(x => x.id === commentId)).toBe(true);
    const byPost = await request(app).get(`/posts/${postId}/comments`);
    expect(byPost.status).toBe(200);
    expect(byPost.body.some(x => x.id === commentId)).toBe(true);
    expect((await request(app).post('/comments').send({ post_id: 2147483647, author_id: authorId, content: 'bad FK' })).status).toBe(400);
  });

  it('deletes posts and comments by cascade, then deletes author', async () => {
    expect((await request(app).delete(`/posts/${postId}`)).status).toBe(204);
    expect((await request(app).get(`/posts/${postId}`)).status).toBe(404);
    expect((await request(app).get('/comments')).body.some(x => x.id === commentId)).toBe(false);
    const second = await request(app).post('/posts').send({ title: 'Cascade', content: 'Text', author_id: authorId });
    expect(second.status).toBe(201);
    expect((await request(app).delete(`/authors/${authorId}`)).status).toBe(204);
    expect((await request(app).get(`/authors/${authorId}`)).status).toBe(404);
    expect((await request(app).get(`/posts/${second.body.id}`)).status).toBe(404);
  });
  it('serves the OpenAPI JSON and Swagger UI', async () => {
    const spec = await request(app).get('/openapi.json');
    expect(spec.status).toBe(200);
    expect(spec.body.paths['/comments'].post).toBeDefined();
    expect((await request(app).get('/docs/')).status).toBe(200);
  });
});
