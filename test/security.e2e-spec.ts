import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../src/app.module.js'

// Source: /input/src/AppBundle/Controller/SecurityController.php

describe('SecurityController (e2e)', () => {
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

  // ─── GET /login ───────────────────────────────────────────────────────────

  describe('GET /login', () => {
    it('should return 200 with login form', async () => {
      const response = await request(app.getHttpServer())
        .get('/login')
        .expect(200)

      expect(response.body).toHaveProperty('form')
    })

    it('should redirect to home if already authenticated', async () => {
      await request(app.getHttpServer())
        .get('/login')
        .set('Authorization', 'Bearer user-token')
        .expect(302)
    })

    it('should expose last username in the response (for pre-filling the form)', async () => {
      const response = await request(app.getHttpServer())
        .get('/login')
        .expect(200)

      expect(response.body).toHaveProperty('lastUsername')
    })

    it('should expose authentication error when login previously failed', async () => {
      // Simulate a session with a previous authentication error
      const response = await request(app.getHttpServer())
        .get('/login')
        .set('Cookie', 'auth_error=Invalid credentials')
        .expect(200)

      expect(response.body).toHaveProperty('error')
    })

    it('should return 200 and expose error message for invalid credentials via POST then GET', async () => {
      // Step 1: POST invalid credentials
      await request(app.getHttpServer())
        .post('/login_check')
        .send({ _username: 'wronguser', _password: 'wrongpassword' })
        .expect(401)

      // Step 2: GET /login should show the error
      const response = await request(app.getHttpServer())
        .get('/login')
        .expect(200)

      expect(response.body).toHaveProperty('error')
      expect(response.body.error).toBeTruthy()
    })
  })

  // ─── GET /logout ──────────────────────────────────────────────────────────

  describe('GET /logout', () => {
    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .get('/logout')
        .expect(401)
    })

    it('should return 302 redirect to home page when authenticated', async () => {
      await request(app.getHttpServer())
        .get('/logout')
        .set('Authorization', 'Bearer user-token')
        .expect(302)
    })

    it('should invalidate the session after logout', async () => {
      // After logout, accessing a protected resource should return 401
      const logoutResponse = await request(app.getHttpServer())
        .get('/logout')
        .set('Authorization', 'Bearer user-token')
        .expect(302)

      const sessionCookie = logoutResponse.headers['set-cookie']

      const protectedResponse = await request(app.getHttpServer())
        .get('/admin/post/')
        .set('Cookie', sessionCookie ?? '')
        .expect(401)

      expect(protectedResponse.status).toBe(401)
    })
  })
})
