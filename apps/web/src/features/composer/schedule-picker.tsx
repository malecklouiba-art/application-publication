'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useComposerDraftStore } from '@/store/composer-draft-store';

export function SchedulePicker() {
  const scheduledAt = useComposerDraftStore((state) => state.scheduledAt);
  const setScheduledAt = useComposerDraftStore((state) => state.setScheduledAt);
  const [isScheduling, setIsScheduling] = React.useState(Boolean(scheduledAt));

  return (
    <div className="space-y-2">
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => {
            setIsScheduling(false);
            setScheduledAt(null);
          }}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
            !isScheduling
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          }`}
        >
          Brouillon
        </button>
        <button
          type="button"
          onClick={() => setIsScheduling(true)}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
            isScheduling
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          }`}
        >
          Programmer
        </button>
      </div>

      {isScheduling && (
        <div className="space-y-1.5">
          <Label htmlFor="scheduledAt">Date et heure</Label>
          <Input
            id="scheduledAt"
            type="datetime-local"
            min={new Date().toISOString().slice(0, 16)}
            value={scheduledAt ? toLocalInputValue(scheduledAt) : ''}
            onChange={(event) =>
              setScheduledAt(event.target.value ? new Date(event.target.value).toISOString() : null)
            }
          />
        </div>
      )}
    </div>
  );
}

function toLocalInputValue(isoString: string): string {
  const date = new Date(isoString);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}
