import { History } from 'lucide-react';
import { PhasePlaceholder } from '@/features/dashboard/phase-placeholder';

export default function HistoryPage() {
  return (
    <PhasePlaceholder
      icon={History}
      phase="Phase 5"
      title="Historique"
      description="Toutes vos publications passées, filtrables par réseau, date, statut et type."
    />
  );
}
