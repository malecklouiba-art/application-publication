'use client';

import { useDroppable } from '@dnd-kit/core';
import { cn } from '@/lib/utils';
import { isSameMonth, isToday } from '@/lib/calendar-date';
import { PostChip } from './post-chip';
import type { CalendarScheduleDto } from '@app/types';

interface DayCellProps {
  date: Date;
  dateKey: string;
  monthAnchor: Date;
  schedules: CalendarScheduleDto[];
  compact?: boolean;
}

export function DayCell({ date, dateKey, monthAnchor, schedules, compact }: DayCellProps) {
  const { setNodeRef, isOver } = useDroppable({ id: dateKey, data: { dateKey } });
  const outsideMonth = compact && !isSameMonth(date, monthAnchor);
  const today = isToday(date);

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex min-h-24 flex-col gap-1 border-b border-r border-border p-1.5 transition-colors',
        compact && 'min-h-28',
        !compact && 'min-h-[28rem]',
        outsideMonth && 'bg-muted/30',
        isOver && 'bg-accent',
      )}
    >
      <span
        className={cn(
          'text-xs font-medium',
          outsideMonth ? 'text-muted-foreground/50' : 'text-muted-foreground',
          today &&
            'bg-primary text-primary-foreground flex h-5 w-5 items-center justify-center rounded-full',
        )}
      >
        {date.getDate()}
      </span>
      <div className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {schedules.map((schedule) => (
          <PostChip key={schedule.id} schedule={schedule} />
        ))}
      </div>
    </div>
  );
}
