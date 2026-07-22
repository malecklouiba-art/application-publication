import { apiFetch } from '@/lib/api-client';
import type { WorkspaceDto, WorkspaceMemberDto, WorkspaceRole } from '@app/types';

export function listWorkspaces(): Promise<WorkspaceDto[]> {
  return apiFetch<WorkspaceDto[]>('/api/workspaces');
}

export function createWorkspace(input: { name: string; timezone?: string }): Promise<WorkspaceDto> {
  return apiFetch<WorkspaceDto>('/api/workspaces', { method: 'POST', body: input });
}

export function getWorkspace(id: string): Promise<WorkspaceDto> {
  return apiFetch<WorkspaceDto>(`/api/workspaces/${id}`);
}

export function listWorkspaceMembers(id: string): Promise<WorkspaceMemberDto[]> {
  return apiFetch<WorkspaceMemberDto[]>(`/api/workspaces/${id}/members`);
}

export function inviteWorkspaceMember(
  id: string,
  input: { email: string; role: WorkspaceRole },
): Promise<WorkspaceMemberDto> {
  return apiFetch<WorkspaceMemberDto>(`/api/workspaces/${id}/members`, {
    method: 'POST',
    body: input,
  });
}
