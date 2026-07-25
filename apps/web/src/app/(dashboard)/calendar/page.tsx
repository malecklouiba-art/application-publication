'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useWorkspaceStore } from '@/store/workspace-store';
import { useSchedules } from '@/features/calendar/use-calendar';
import { CalendarGrid } from '@/features/calendar/calendar-grid';
import {
  monthLabel,
  rangeForView,
  shiftAnchor,
  weekdayLabel,
  type CalendarViewMode,
} from '@/lib/calendar-date';

const VIEW_MODES: { value: CalendarViewMode; label: string }[] = [
  { value: 'day', label: 'Jour' },
  { value: 'week', label: 'Semaine' },
  { value: 'month', label: 'Mois' },
];

export default function CalendarPage() {
  const workspaceId = useWorkspaceStore((state) => state.currentWorkspaceId);
  const [mode, setMode] = useState<CalendarViewMode>('month');
  const [anchor, setAnchor] = useState(() => new Date());

  const { from, to } = useMemo(() => rangeForView(anchor, mode), [anchor, mode]);
  const { data: schedules = [] } = useSchedules(workspaceId, from, to);

  const title =
    mode === 'day'
      ? `${weekdayLabel(anchor)} ${anchor.getDate()} ${monthLabel(anchor)}`
      : monthLabel(anchor);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-6 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Calendrier éditorial</h1>
          <p className="text-muted-foreground text-sm">
            Glissez une publication pour la reprogrammer, double-cliquez pour la modifier.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border p-1">
          {VIEW_MODES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setMode(item.value)}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                mode === item.value
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setAnchor((current) => shiftAnchor(current, mode, -1))}
            aria-label="Période précédente"
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setAnchor((current) => shiftAnchor(current, mode, 1))}
            aria-label="Période suivante"
          >
            <ChevronRight />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setAnchor(new Date())}>
            Aujourd&apos;hui
          </Button>
        </div>
        <h2 className="text-sm font-medium capitalize">{title}</h2>
      </div>

      <CalendarGrid workspaceId={workspaceId} anchor={anchor} mode={mode} schedules={schedules} />
    </div>
  );
}
