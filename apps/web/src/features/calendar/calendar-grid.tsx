'use client';

import { useMemo } from 'react';
import { DndContext, type DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { DayCell } from './day-cell';
import { useReschedule } from './use-calendar';
import { dateKey, getVisibleDays, weekdayLabel, withDateKeepingTime } from '@/lib/calendar-date';
import type { CalendarViewMode } from '@/lib/calendar-date';
import type { CalendarScheduleDto } from '@app/types';

interface CalendarGridProps {
  workspaceId: string | null;
  anchor: Date;
  mode: CalendarViewMode;
  schedules: CalendarScheduleDto[];
}

export function CalendarGrid({ workspaceId, anchor, mode, schedules }: CalendarGridProps) {
  const reschedule = useReschedule(workspaceId);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const days = useMemo(() => getVisibleDays(anchor, mode), [anchor, mode]);

  const schedulesByDay = useMemo(() => {
    const grouped = new Map<string, CalendarScheduleDto[]>();
    for (const schedule of schedules) {
      const key = dateKey(new Date(schedule.scheduledAt));
      const bucket = grouped.get(key) ?? [];
      bucket.push(schedule);
      grouped.set(key, bucket);
    }
    for (const bucket of grouped.values()) {
      bucket.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
    }
    return grouped;
  }, [schedules]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const schedule = active.data.current?.schedule as CalendarScheduleDto | undefined;
    const targetDateKey = over.id as string;
    if (!schedule || dateKey(new Date(schedule.scheduledAt)) === targetDateKey) return;

    const [year, month, day] = targetDateKey.split('-').map(Number);
    const targetDate = new Date(year!, month! - 1, day!);
    const scheduledAt = withDateKeepingTime(new Date(schedule.scheduledAt), targetDate);
    reschedule.mutate({ postId: schedule.postId, scheduledAt });
  }

  const compact = mode === 'month';
  const gridCols = mode === 'day' ? 'grid-cols-1' : 'grid-cols-7';

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="overflow-hidden rounded-lg border border-border">
        {mode !== 'day' && (
          <div className={`grid ${gridCols} border-b border-border bg-muted/40`}>
            {days.slice(0, mode === 'week' ? 7 : 7).map((day) => (
              <div
                key={dateKey(day)}
                className="text-muted-foreground border-r border-border px-2 py-2 text-xs font-medium last:border-r-0"
              >
                {weekdayLabel(day)}
              </div>
            ))}
          </div>
        )}
        <div className={`grid ${gridCols}`}>
          {days.map((day) => (
            <DayCell
              key={dateKey(day)}
              date={day}
              dateKey={dateKey(day)}
              monthAnchor={anchor}
              schedules={schedulesByDay.get(dateKey(day)) ?? []}
              compact={compact}
            />
          ))}
        </div>
      </div>
    </DndContext>
  );
}
