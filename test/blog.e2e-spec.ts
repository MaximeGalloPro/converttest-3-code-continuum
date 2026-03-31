import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../src/app.module.js'

// Source: /input/src/AppBundle/Controller/BlogController.php

describe('BlogController (e2e)', () => {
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

  // ─── GET /blog/ ───────────────────────────────────────────────────────────

  describe('GET /blog/', () => {
    it('should return 200 with paginated posts', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/')
        .expect(200)

      expect(response.body).toHaveProperty('posts')
      expect(Array.isArray(response.body.posts)).toBe(true)
    })

    it('should return at most 10 posts per page (NUM_ITEMS)', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/')
        .expect(200)

      expect(response.body.posts.length).toBeLessThanOrEqual(10)
    })

    it('should return pagination metadata', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/')
        .expect(200)

      expect(response.body).toHaveProperty('currentPage')
      expect(response.body).toHaveProperty('totalPages')
      expect(response.body.currentPage).toBe(1)
    })

    it('should only return posts with publishedAt <= now', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/')
        .expect(200)

      const now = new Date()
      for (const post of response.body.posts) {
        expect(new Date(post.publishedAt).getTime()).toBeLessThanOrEqual(now.getTime())
      }
    })

    it('should return posts ordered by publishedAt DESC', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/')
        .expect(200)

      const posts = response.body.posts
      for (let i = 0; i < posts.length - 1; i++) {
        expect(new Date(posts[i].publishedAt).getTime()).toBeGreaterThanOrEqual(
          new Date(posts[i + 1].publishedAt).getTime(),
        )
      }
    })
  })

  // ─── GET /blog/rss.xml ────────────────────────────────────────────────────

  describe('GET /blog/rss.xml', () => {
    it('should return 200 with XML content type', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/rss.xml')
        .expect(200)

      expect(response.headers['content-type']).toMatch(/application\/rss\+xml|application\/xml|text\/xml/)
    })

    it('should return valid RSS feed with channel element', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/rss.xml')
        .expect(200)

      expect(response.text).toContain('<rss')
      expect(response.text).toContain('<channel>')
      expect(response.text).toContain('</channel>')
      expect(response.text).toContain('</rss>')
    })

    it('should include post items in the RSS feed', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/rss.xml')
        .expect(200)

      expect(response.text).toContain('<item>')
      expect(response.text).toContain('<title>')
      expect(response.text).toContain('<description>')
      expect(response.text).toContain('<pubDate>')
    })
  })

  // ─── GET /blog/page/{page} ────────────────────────────────────────────────

  describe('GET /blog/page/:page', () => {
    it('should return 200 with posts for page 1', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/page/1')
        .expect(200)

      expect(response.body).toHaveProperty('posts')
      expect(Array.isArray(response.body.posts)).toBe(true)
      expect(response.body.currentPage).toBe(1)
    })

    it('should return 200 with posts for page 2', async () => {
      const response = await request(app.getHttpServer())
        .get('/blog/page/2')
        .expect(200)

      expect(response.body).toHaveProperty('posts')
      expect(response.body.currentPage).toBe(2)
    })

    it('should return 404 for non-existent page (page 0 or negative)', async () => {
      await request(app.getHttpServer())
        .get('/blog/page/0')
        .expect(404)
    })

    it('should return 404 for page beyond total pages', async () => {
      await request(app.getHttpServer())
        .get('/blog/page/99999')
        .expect(404)
    })

    it('should return 400 for non-numeric page parameter', async () => {
      await request(app.getHttpServer())
        .get('/blog/page/abc')
        .expect(400)
    })
  })

  // ─── POST /blog/comment/{postSlug}/new ────────────────────────────────────

  describe('POST /blog/comment/:postSlug/new', () => {
    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .post('/blog/comment/my-first-post/new')
        .send({ content: 'This is a valid comment' })
        .expect(401)
    })

    it('should return 404 when post slug does not exist', async () => {
      await request(app.getHttpServer())
        .post('/blog/comment/non-existent-slug/new')
        .set('Authorization', 'Bearer user-token')
        .send({ content: 'This is a valid comment' })
        .expect(404)
    })

    it('should return 422 when content is blank', async () => {
      await request(app.getHttpServer())
        .post('/blog/comment/my-first-post/new')
        .set('Authorization', 'Bearer user-token')
        .send({ content: '' })
        .expect(422)
    })

    it('should return 422 when content is shorter than 5 characters', async () => {
      await request(app.getHttpServer())
        .post('/blog/comment/my-first-post/new')
        .set('Authorization', 'Bearer user-token')
        .send({ content: 'Hi' })
        .expect(422)
    })

    it('should return 422 when content exceeds 10000 characters', async () => {
      await request(app.getHttpServer())
        .post('/blog/comment/my-first-post/new')
        .set('Authorization', 'Bearer user-token')
        .send({ content: 'A'.repeat(10001) })
        .expect(422)
    })

    it('should return 422 when content contains "@" (anti-spam rule)', async () => {
      await request(app.getHttpServer())
        .post('/blog/comment/my-first-post/new')
        .set('Authorization', 'Bearer user-token')
        .send({ content: 'Please contact me@example.com for more info' })
        .expect(422)
    })

    it('should return 201 and create comment when payload is valid', async () => {
      const response = await request(app.getHttpServer())
        .post('/blog/comment/my-first-post/new')
        .set('Authorization', 'Bearer user-token')
        .send({ content: 'This is a valid comment without spam' })
        .expect(201)

      expect(response.body).toHaveProperty('id')
      expect(response.body).toHaveProperty('content', 'This is a valid comment without spam')
      expect(response.body).toHaveProperty('publishedAt')
      expect(response.body).toHaveProperty('author')
    })
  })
})
