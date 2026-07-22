import { FileEdit } from 'lucide-react';
import { PhasePlaceholder } from '@/features/dashboard/phase-placeholder';

export default function DraftsPage() {
  return (
    <PhasePlaceholder
      icon={FileEdit}
      phase="Phase 4"
      title="Brouillons"
      description="Sauvegarde automatique de vos publications en cours et historique des versions."
    />
  );
}
