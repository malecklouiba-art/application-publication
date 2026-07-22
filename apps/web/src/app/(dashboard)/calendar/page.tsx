import { CalendarDays } from 'lucide-react';
import { PhasePlaceholder } from '@/features/dashboard/phase-placeholder';

export default function CalendarPage() {
  return (
    <PhasePlaceholder
      icon={CalendarDays}
      phase="Phase 5"
      title="Calendrier éditorial"
      description="Vue jour / semaine / mois avec glisser-déposer pour reprogrammer vos publications d'un geste."
    />
  );
}
