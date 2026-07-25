'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createWorkspace,
  inviteWorkspaceMember,
  listWorkspaceMembers,
  listWorkspaces,
} from '@/lib/api/workspaces';
import type { WorkspaceRole } from '@app/types';
import { useAuthStore } from '@/store/auth-store';
import { useWorkspaceStore } from '@/store/workspace-store';

export function useWorkspaces() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ['workspaces'],
    queryFn: listWorkspaces,
    enabled: Boolean(accessToken),
    staleTime: 60_000,
  });
}

export function useWorkspaceMembers(workspaceId: string | null) {
  return useQuery({
    queryKey: ['workspaces', workspaceId, 'members'],
    queryFn: () => listWorkspaceMembers(workspaceId as string),
    enabled: Boolean(workspaceId),
    // Invites already invalidate this explicitly — membership otherwise
    // changes rarely, so a longer staleTime just cuts redundant refetches.
    staleTime: 5 * 60_000,
  });
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; timezone?: string }) => createWorkspace(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['workspaces'] }),
  });
}

export function useInviteWorkspaceMember(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { email: string; role: WorkspaceRole }) =>
      inviteWorkspaceMember(workspaceId, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'members'] }),
  });
}

// Ensures the user always lands on a workspace: selects the first one found,
// or silently creates a default one on first login (frictionless onboarding).
export function useWorkspaceBootstrap() {
  const { data: workspaces, isLoading } = useWorkspaces();
  const currentWorkspaceId = useWorkspaceStore((state) => state.currentWorkspaceId);
  const setCurrentWorkspaceId = useWorkspaceStore((state) => state.setCurrentWorkspaceId);
  const user = useAuthStore((state) => state.user);
  const createMutation = useCreateWorkspace();

  React.useEffect(() => {
    if (isLoading || !workspaces) return;

    if (workspaces.length === 0) {
      if (createMutation.isPending || createMutation.isSuccess) return;
      const defaultName = user?.name
        ? `Espace de ${user.name.split(' ')[0]}`
        : 'Mon espace de travail';
      createMutation.mutate({ name: defaultName });
      return;
    }

    const stillValid = workspaces.some((workspace) => workspace.id === currentWorkspaceId);
    if (!currentWorkspaceId || !stillValid) {
      setCurrentWorkspaceId(workspaces[0]!.id);
    }
  }, [workspaces, isLoading, currentWorkspaceId, setCurrentWorkspaceId, user, createMutation]);

  const isCreatingDefault = workspaces?.length === 0 && createMutation.isPending;
  const isReady = !isLoading && Boolean(currentWorkspaceId);

  return { isReady: isReady && !isCreatingDefault };
}
