import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { prisma } from '@app/database';
import { createTestApp, uniqueEmail, E2E_PASSWORD } from './test-app';

interface AuthedUser {
  email: string;
  accessToken: string;
  workspaceId: string;
}

async function registerWithWorkspace(app: INestApplication, label: string): Promise<AuthedUser> {
  const email = uniqueEmail(label);
  const registerRes = await request(app.getHttpServer())
    .post('/api/auth/register')
    .send({ email, password: E2E_PASSWORD, name: label })
    .expect(201);
  const accessToken: string = registerRes.body.accessToken;

  const workspaceRes = await request(app.getHttpServer())
    .post('/api/workspaces')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({ name: `${label} workspace` })
    .expect(201);

  return { email, accessToken, workspaceId: workspaceRes.body.id };
}

// These exercise the workspace-scoping check every resource controller is
// supposed to apply (assertWorkspaceAccess + a workspace-scoped repository
// lookup) — an authenticated user who is a genuine member of *a* workspace
// must still be refused access to a *different* workspace's data, whether
// they reference it by someone else's workspaceId or smuggle their own
// workspaceId in alongside someone else's resource id.
describe('Cross-workspace isolation (e2e)', () => {
  let app: INestApplication;
  let userA: AuthedUser;
  let userB: AuthedUser;
  let postIdInWorkspaceA: string;

  beforeAll(async () => {
    app = await createTestApp();
    userA = await registerWithWorkspace(app, 'isolation-user-a');
    userB = await registerWithWorkspace(app, 'isolation-user-b');

    // No real OAuth app is configured for this test run, so seed a
    // "connected" social account directly via Prisma — the same stand-in
    // used for manual verification throughout earlier phases (see
    // docs/ARCHITECTURE.md).
    const account = await prisma.socialAccount.create({
      data: {
        workspaceId: userA.workspaceId,
        platform: 'INSTAGRAM',
        externalAccountId: `e2e-isolation-${Date.now()}`,
        username: 'isolation_test_account',
        status: 'CONNECTED',
      },
    });

    const postRes = await request(app.getHttpServer())
      .post('/api/posts')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({
        workspaceId: userA.workspaceId,
        type: 'POST',
        caption: 'Belongs to workspace A only',
        mediaIds: [],
        socialAccountIds: [account.id],
        scheduledAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      })
      .expect(201);
    postIdInWorkspaceA = postRes.body.id;
  });

  afterAll(async () => {
    await prisma.post.deleteMany({ where: { workspaceId: userA.workspaceId } });
    await prisma.socialAccount.deleteMany({ where: { workspaceId: userA.workspaceId } });
    await prisma.workspace.deleteMany({
      where: { id: { in: [userA.workspaceId, userB.workspaceId] } },
    });
    await prisma.user.deleteMany({ where: { email: { in: [userA.email, userB.email] } } });
    await app.close();
  });

  it("hides another workspace's post even when queried under the caller's own workspaceId", async () => {
    // userB passes their OWN workspaceId (a genuine membership) alongside
    // userA's postId — the lookup is scoped by workspaceId, so this must
    // come back as not-found, not as userA's content.
    await request(app.getHttpServer())
      .get(`/api/posts/${postIdInWorkspaceA}?workspaceId=${userB.workspaceId}`)
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .expect(404);
  });

  it('refuses access to a workspace the caller does not belong to at all', async () => {
    await request(app.getHttpServer())
      .get(`/api/posts/${postIdInWorkspaceA}?workspaceId=${userA.workspaceId}`)
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .expect(404);
  });

  it("refuses to reschedule another workspace's post via the calendar endpoint", async () => {
    // Regression test for the gap fixed in Phase 8: the schedule lookup used
    // to be keyed by postId alone, so a caller could pass their own
    // (legitimate) workspaceId alongside a foreign postId and silently
    // reschedule someone else's post. It must now come back as not-found,
    // and the schedule must be untouched.
    const before = await prisma.schedule.findUnique({ where: { postId: postIdInWorkspaceA } });

    await request(app.getHttpServer())
      .patch(`/api/schedules/${postIdInWorkspaceA}?workspaceId=${userB.workspaceId}`)
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .send({ scheduledAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString() })
      .expect(404);

    const after = await prisma.schedule.findUnique({ where: { postId: postIdInWorkspaceA } });
    expect(after?.scheduledAt).toEqual(before?.scheduledAt);
    expect(after?.workspaceId).toBe(userA.workspaceId);
  });

  it("refuses to duplicate another workspace's post", async () => {
    await request(app.getHttpServer())
      .post(`/api/posts/${postIdInWorkspaceA}/duplicate?workspaceId=${userB.workspaceId}`)
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .expect(404);
  });

  it("refuses to delete another workspace's post", async () => {
    await request(app.getHttpServer())
      .delete(`/api/posts/${postIdInWorkspaceA}?workspaceId=${userB.workspaceId}`)
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .expect(404);

    const stillExists = await prisma.post.findUnique({ where: { id: postIdInWorkspaceA } });
    expect(stillExists).not.toBeNull();
  });
});
