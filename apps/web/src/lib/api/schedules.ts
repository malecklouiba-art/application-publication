import { apiFetch } from '@/lib/api-client';
import type { CalendarScheduleDto } from '@app/types';

export function listSchedules(
  workspaceId: string,
  from: string,
  to: string,
): Promise<CalendarScheduleDto[]> {
  const params = new URLSearchParams({ workspaceId, from, to });
  return apiFetch<CalendarScheduleDto[]>(`/api/schedules?${params.toString()}`);
}

export function reschedulePost(
  workspaceId: string,
  postId: string,
  scheduledAt: string,
  timezone?: string,
): Promise<CalendarScheduleDto> {
  return apiFetch<CalendarScheduleDto>(`/api/schedules/${postId}?workspaceId=${workspaceId}`, {
    method: 'PATCH',
    body: { scheduledAt, timezone },
  });
}
