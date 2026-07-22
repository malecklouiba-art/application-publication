export const WORKSPACE_ROLES = ['OWNER', 'ADMIN', 'EDITOR', 'VIEWER'] as const;
export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number];

export interface WorkspaceDto {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  timezone: string;
  createdAt: string;
}

export interface WorkspaceMemberDto {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  joinedAt: string | null;
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
  };
}
