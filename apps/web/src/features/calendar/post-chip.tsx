'use client';

import { useDraggable } from '@dnd-kit/core';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Repeat } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PLATFORM_ACCENT } from '@/features/accounts/platform-meta';
import type { CalendarScheduleDto } from '@app/types';

export function PostChip({ schedule }: { schedule: CalendarScheduleDto }) {
  const router = useRouter();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: schedule.id,
    data: { schedule },
  });

  const platform = schedule.post.targets[0]?.socialAccount.platform;
  const time = new Date(schedule.scheduledAt).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const isFailed = schedule.post.status === 'FAILED';

  return (
    <button
      ref={setNodeRef}
      type="button"
      {...listeners}
      {...attributes}
      onDoubleClick={() => router.push(`/composer?postId=${schedule.postId}`)}
      style={
        transform
          ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
          : undefined
      }
      className={cn(
        'flex w-full items-center gap-1.5 rounded-md border border-border bg-card px-1.5 py-1 text-left text-xs shadow-sm transition-opacity',
        isDragging && 'z-50 opacity-50',
      )}
      title="Glisser pour reprogrammer, double-clic pour modifier"
    >
      {platform && <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', PLATFORM_ACCENT[platform])} />}
      <span className="text-muted-foreground shrink-0 tabular-nums">{time}</span>
      {schedule.isRecurring && (
        <Repeat className="text-muted-foreground h-3 w-3 shrink-0" aria-label="Récurrent" />
      )}
      <span className="truncate">{schedule.post.caption || 'Sans légende'}</span>
      {isFailed && <AlertTriangle className="text-destructive ml-auto h-3 w-3 shrink-0" />}
    </button>
  );
}
