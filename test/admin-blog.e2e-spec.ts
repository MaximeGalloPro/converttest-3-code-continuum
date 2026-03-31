import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../src/app.module.js'

// Source: /input/src/AppBundle/Controller/Admin/BlogController.php

describe('Admin\\BlogController (e2e)', () => {
  let app: INestApplication

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()
    app = moduleFixture.createNestApplication()
    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  // ─── GET /admin/post/ ──────────────────────────────────────────────────────

  describe('GET /admin/post/', () => {
    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/')
        .expect(401)
    })

    it('should return 403 when authenticated without ROLE_ADMIN', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/')
        .set('Authorization', 'Bearer user-token')
        .expect(403)
    })

    it('should return 200 with list of posts when authenticated as ROLE_ADMIN', async () => {
      const response = await request(app.getHttpServer())
        .get('/admin/post/')
        .set('Authorization', 'Bearer admin-token')
        .expect(200)

      expect(response.body).toHaveProperty('posts')
      expect(Array.isArray(response.body.posts)).toBe(true)
    })
  })

  // ─── GET /admin/post/new ───────────────────────────────────────────────────

  describe('GET /admin/post/new', () => {
    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/new')
        .expect(401)
    })

    it('should return 403 when authenticated without ROLE_ADMIN', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/new')
        .set('Authorization', 'Bearer user-token')
        .expect(403)
    })

    it('should return 200 with new post form when authenticated as ROLE_ADMIN', async () => {
      const response = await request(app.getHttpServer())
        .get('/admin/post/new')
        .set('Authorization', 'Bearer admin-token')
        .expect(200)

      expect(response.body).toHaveProperty('form')
    })
  })

  // ─── POST /admin/post/new ──────────────────────────────────────────────────

  describe('POST /admin/post/new', () => {
    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/new')
        .send({ title: 'Test Post', summary: 'Summary', content: 'Content here' })
        .expect(401)
    })

    it('should return 403 when authenticated without ROLE_ADMIN', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/new')
        .set('Authorization', 'Bearer user-token')
        .send({ title: 'Test Post', summary: 'Summary', content: 'Content here' })
        .expect(403)
    })

    it('should return 422 when payload is invalid (missing required fields)', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/new')
        .set('Authorization', 'Bearer admin-token')
        .send({})
        .expect(422)
    })

    it('should return 422 when content is shorter than 10 characters', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/new')
        .set('Authorization', 'Bearer admin-token')
        .send({ title: 'Test', summary: 'Summary', content: 'Short' })
        .expect(422)
    })

    it('should return 422 when more than 4 tags are provided', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/new')
        .set('Authorization', 'Bearer admin-token')
        .send({
          title: 'Test Post',
          summary: 'Summary',
          content: 'Valid content here',
          tags: ['tag1', 'tag2', 'tag3', 'tag4', 'tag5'],
        })
        .expect(422)
    })

    it('should return 201 and create post when payload is valid', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/post/new')
        .set('Authorization', 'Bearer admin-token')
        .send({
          title: 'New Admin Post',
          summary: 'A short summary',
          content: 'This is valid content',
          tags: ['nestjs'],
        })
        .expect(201)

      expect(response.body).toHaveProperty('id')
      expect(response.body).toHaveProperty('slug')
      expect(response.body.title).toBe('New Admin Post')
    })
  })

  // ─── GET /admin/post/{id} ──────────────────────────────────────────────────

  describe('GET /admin/post/:id', () => {
    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/1')
        .expect(401)
    })

    it('should return 403 when authenticated without ROLE_ADMIN', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/1')
        .set('Authorization', 'Bearer user-token')
        .expect(403)
    })

    it('should return 404 when post does not exist', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/99999')
        .set('Authorization', 'Bearer admin-token')
        .expect(404)
    })

    it('should return 200 with post details when post exists', async () => {
      const response = await request(app.getHttpServer())
        .get('/admin/post/1')
        .set('Authorization', 'Bearer admin-token')
        .expect(200)

      expect(response.body).toHaveProperty('id', 1)
      expect(response.body).toHaveProperty('title')
      expect(response.body).toHaveProperty('content')
      expect(response.body).toHaveProperty('author')
    })
  })

  // ─── GET /admin/post/{id}/edit ─────────────────────────────────────────────

  describe('GET /admin/post/:id/edit', () => {
    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/1/edit')
        .expect(401)
    })

    it('should return 403 when authenticated without ROLE_ADMIN', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/1/edit')
        .set('Authorization', 'Bearer user-token')
        .expect(403)
    })

    it('should return 404 when post does not exist', async () => {
      await request(app.getHttpServer())
        .get('/admin/post/99999/edit')
        .set('Authorization', 'Bearer admin-token')
        .expect(404)
    })

    it('should return 200 with edit form when post exists', async () => {
      const response = await request(app.getHttpServer())
        .get('/admin/post/1/edit')
        .set('Authorization', 'Bearer admin-token')
        .expect(200)

      expect(response.body).toHaveProperty('form')
      expect(response.body).toHaveProperty('post')
    })
  })

  // ─── POST /admin/post/{id}/edit ────────────────────────────────────────────

  describe('POST /admin/post/:id/edit', () => {
    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/1/edit')
        .send({ title: 'Updated Title', summary: 'Updated summary', content: 'Updated content here' })
        .expect(401)
    })

    it('should return 403 when authenticated without ROLE_ADMIN', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/1/edit')
        .set('Authorization', 'Bearer user-token')
        .send({ title: 'Updated Title', summary: 'Updated summary', content: 'Updated content here' })
        .expect(403)
    })

    it('should return 404 when post does not exist', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/99999/edit')
        .set('Authorization', 'Bearer admin-token')
        .send({ title: 'Updated Title', summary: 'Updated summary', content: 'Updated content here' })
        .expect(404)
    })

    it('should return 422 when payload is invalid', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/1/edit')
        .set('Authorization', 'Bearer admin-token')
        .send({ title: '', summary: '', content: 'x' })
        .expect(422)
    })

    it('should return 200 and update post when payload is valid', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/post/1/edit')
        .set('Authorization', 'Bearer admin-token')
        .send({
          title: 'Updated Title',
          summary: 'Updated summary',
          content: 'Updated content here',
        })
        .expect(200)

      expect(response.body).toHaveProperty('id', 1)
      expect(response.body.title).toBe('Updated Title')
    })
  })

  // ─── POST /admin/post/{id}/delete ─────────────────────────────────────────

  describe('POST /admin/post/:id/delete', () => {
    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/1/delete')
        .expect(401)
    })

    it('should return 403 when authenticated without ROLE_ADMIN', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/1/delete')
        .set('Authorization', 'Bearer user-token')
        .expect(403)
    })

    it('should return 404 when post does not exist', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/99999/delete')
        .set('Authorization', 'Bearer admin-token')
        .expect(404)
    })

    it('should return 204 and delete post when post exists', async () => {
      await request(app.getHttpServer())
        .post('/admin/post/1/delete')
        .set('Authorization', 'Bearer admin-token')
        .expect(204)

      // Verify the post no longer exists
      await request(app.getHttpServer())
        .get('/admin/post/1')
        .set('Authorization', 'Bearer admin-token')
        .expect(404)
    })
  })
})
