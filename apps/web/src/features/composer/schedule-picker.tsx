'use client';

import * as React from 'react';
import { Repeat } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useComposerDraftStore } from '@/store/composer-draft-store';
import { RECURRENCE_FREQUENCIES, RECURRENCE_FREQUENCY_LABELS, type RecurrenceFrequency } from '@app/types';

const selectClassName =
  'border-input focus-visible:ring-ring h-9 w-full rounded-lg border bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2';

const REPEATABLE_FREQUENCIES = RECURRENCE_FREQUENCIES.filter((frequency) => frequency !== 'NONE');

export function SchedulePicker() {
  const scheduledAt = useComposerDraftStore((state) => state.scheduledAt);
  const setScheduledAt = useComposerDraftStore((state) => state.setScheduledAt);
  const isRecurring = useComposerDraftStore((state) => state.isRecurring);
  const setIsRecurring = useComposerDraftStore((state) => state.setIsRecurring);
  const recurrenceFrequency = useComposerDraftStore((state) => state.recurrenceFrequency);
  const setRecurrenceFrequency = useComposerDraftStore((state) => state.setRecurrenceFrequency);
  const recurrenceRule = useComposerDraftStore((state) => state.recurrenceRule);
  const setRecurrenceRule = useComposerDraftStore((state) => state.setRecurrenceRule);
  const recurrenceEndsAt = useComposerDraftStore((state) => state.recurrenceEndsAt);
  const setRecurrenceEndsAt = useComposerDraftStore((state) => state.setRecurrenceEndsAt);
  const [isScheduling, setIsScheduling] = React.useState(Boolean(scheduledAt));

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => {
            setIsScheduling(false);
            setScheduledAt(null);
            setIsRecurring(false);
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

      {isScheduling && (
        <div className="space-y-3 border-t border-border pt-3">
          <button
            type="button"
            onClick={() => {
              const next = !isRecurring;
              setIsRecurring(next);
              if (next && recurrenceFrequency === 'NONE') setRecurrenceFrequency('WEEKLY');
            }}
            className="flex items-center gap-2 text-sm font-medium"
          >
            <span
              className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                isRecurring ? 'bg-primary justify-end' : 'bg-secondary justify-start'
              }`}
            >
              <span className="h-4 w-4 rounded-full bg-white shadow-sm" />
            </span>
            <Repeat className="h-4 w-4" />
            Répéter cette publication
          </button>

          {isRecurring && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="recurrenceFrequency">Fréquence</Label>
                <select
                  id="recurrenceFrequency"
                  value={recurrenceFrequency}
                  onChange={(event) =>
                    setRecurrenceFrequency(event.target.value as RecurrenceFrequency)
                  }
                  className={selectClassName}
                >
                  {REPEATABLE_FREQUENCIES.map((frequency) => (
                    <option key={frequency} value={frequency}>
                      {RECURRENCE_FREQUENCY_LABELS[frequency]}
                    </option>
                  ))}
                </select>
              </div>

              {recurrenceFrequency === 'CUSTOM' && (
                <div className="space-y-1.5">
                  <Label htmlFor="recurrenceRule">Tous les combien de jours</Label>
                  <Input
                    id="recurrenceRule"
                    type="number"
                    min={1}
                    value={recurrenceRule}
                    onChange={(event) => setRecurrenceRule(event.target.value)}
                    placeholder="3"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="recurrenceEndsAt">Se termine le (optionnel)</Label>
                <Input
                  id="recurrenceEndsAt"
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={recurrenceEndsAt ? recurrenceEndsAt.slice(0, 10) : ''}
                  onChange={(event) =>
                    setRecurrenceEndsAt(
                      event.target.value ? new Date(event.target.value).toISOString() : null,
                    )
                  }
                />
              </div>
            </div>
          )}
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
