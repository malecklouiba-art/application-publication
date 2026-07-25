import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { prisma } from '@app/database';
import { createTestApp, uniqueEmail, E2E_PASSWORD } from './test-app';

describe('Auth flow (e2e)', () => {
  // A fresh app (and so a fresh in-memory ThrottlerStorage) per test — the
  // register/login throttle limit is only 5/min, and several tests below
  // legitimately call /api/auth/register more than once each; sharing one
  // instance across the whole describe block would trip that limit on an
  // unrelated test purely from accumulated call count, not from the
  // behavior actually under test (that's what the dedicated rate-limiting
  // describe block below is for).
  let app: INestApplication;
  const registeredEmails: string[] = [];

  beforeEach(async () => {
    app = await createTestApp();
  });

  afterEach(async () => {
    await app.close();
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: { in: registeredEmails } } });
  });

  function register(label: string) {
    const email = uniqueEmail(label);
    registeredEmails.push(email);
    return { email };
  }

  it('registers a new user and returns a usable token pair', async () => {
    const { email } = register('register');

    const res = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email, password: E2E_PASSWORD, name: 'E2E User' })
      .expect(201);

    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.refreshToken).toEqual(expect.any(String));

    await request(app.getHttpServer())
      .get('/api/users/me')
      .set('Authorization', `Bearer ${res.body.accessToken}`)
      .expect(200)
      .expect(({ body }) => expect(body.email).toBe(email));
  });

  it('rejects registering the same email twice', async () => {
    const { email } = register('duplicate');

    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email, password: E2E_PASSWORD, name: 'First' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email, password: E2E_PASSWORD, name: 'Second' })
      .expect(409);
  });

  it('logs in with correct credentials and rejects a wrong password', async () => {
    const { email } = register('login');
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email, password: E2E_PASSWORD, name: 'Login User' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password: E2E_PASSWORD })
      .expect(200);

    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password: 'the-wrong-password' })
      .expect(401);
  });

  it('rotates the refresh token on use and invalidates the previous one', async () => {
    const { email } = register('refresh');
    const registerRes = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email, password: E2E_PASSWORD, name: 'Refresh User' })
      .expect(201);
    const originalRefreshToken: string = registerRes.body.refreshToken;

    const refreshRes = await request(app.getHttpServer())
      .post('/api/auth/refresh')
      .send({ refreshToken: originalRefreshToken })
      .expect(200);
    expect(refreshRes.body.refreshToken).not.toBe(originalRefreshToken);

    // Single-use rotation: the token just spent must not work a second time.
    await request(app.getHttpServer())
      .post('/api/auth/refresh')
      .send({ refreshToken: originalRefreshToken })
      .expect(401);
  });

  it('logs out and invalidates the refresh token', async () => {
    const { email } = register('logout');
    const registerRes = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email, password: E2E_PASSWORD, name: 'Logout User' })
      .expect(201);
    const { refreshToken } = registerRes.body;

    await request(app.getHttpServer())
      .post('/api/auth/logout')
      .send({ refreshToken })
      .expect(204);

    await request(app.getHttpServer())
      .post('/api/auth/refresh')
      .send({ refreshToken })
      .expect(401);
  });

  it('rejects unauthenticated access to a protected route', () => {
    return request(app.getHttpServer()).get('/api/users/me').expect(401);
  });
});

// Isolated in its own app instance so this suite's throttle counters (an
// in-memory ThrottlerStorage tied to the Nest app instance) can't be
// perturbed by, or bleed into, the auth-flow suite above.
describe('Auth rate limiting (e2e)', () => {
  let app: INestApplication;
  const registeredEmails: string[] = [];

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: { in: registeredEmails } } });
    await app.close();
  });

  it('throttles repeated login attempts from the same client', async () => {
    const email = uniqueEmail('throttle');
    registeredEmails.push(email);
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email, password: E2E_PASSWORD, name: 'Throttle User' })
      .expect(201);

    // AuthController's login route is throttled to 5/min — the first 5
    // wrong-password attempts still reach AuthService (401 each); the 6th
    // must be rejected by ThrottlerGuard before that.
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email, password: 'still-wrong' })
        .expect(401);
    }

    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password: 'still-wrong' })
      .expect(429);
  });
});
