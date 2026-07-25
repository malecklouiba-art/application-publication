'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { listSchedules, reschedulePost } from '@/lib/api/schedules';

export function useSchedules(workspaceId: string | null, from: Date, to: Date) {
  const fromIso = from.toISOString();
  const toIso = to.toISOString();

  return useQuery({
    queryKey: ['workspaces', workspaceId, 'schedules', fromIso, toIso],
    queryFn: () => listSchedules(workspaceId as string, fromIso, toIso),
    enabled: Boolean(workspaceId),
  });
}

export function useReschedule(workspaceId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, scheduledAt }: { postId: string; scheduledAt: Date }) =>
      reschedulePost(
        workspaceId as string,
        postId,
        scheduledAt.toISOString(),
        Intl.DateTimeFormat().resolvedOptions().timeZone,
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'schedules'] }),
  });
}
