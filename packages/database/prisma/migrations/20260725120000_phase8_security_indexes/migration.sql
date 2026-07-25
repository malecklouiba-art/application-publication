-- Phase 8 hardening: denormalize Schedule.workspaceId (avoids joining
-- through Post for the calendar's core workspace+date-range query), and add
-- two indexes that were missing on hot lookup paths (session refresh/logout,
-- and "workspaces a user belongs to").

-- AlterTable: add the column nullable first so existing rows can be
-- backfilled before the NOT NULL constraint is enforced.
ALTER TABLE "schedules" ADD COLUMN "workspaceId" TEXT;

-- Backfill from the related post — every existing schedule row has exactly
-- one post (postId is unique/required), so this always finds a match.
UPDATE "schedules" AS s
SET "workspaceId" = p."workspaceId"
FROM "posts" AS p
WHERE p.id = s."postId";

-- Now safe to enforce NOT NULL.
ALTER TABLE "schedules" ALTER COLUMN "workspaceId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "schedules_workspaceId_scheduledAt_idx" ON "schedules"("workspaceId", "scheduledAt");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_refreshTokenHash_key" ON "sessions"("refreshTokenHash");

-- CreateIndex
CREATE INDEX "workspace_members_userId_idx" ON "workspace_members"("userId");
