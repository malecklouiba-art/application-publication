import { ListChecks } from 'lucide-react';
import { PhasePlaceholder } from '@/features/dashboard/phase-placeholder';

export default function QueuePage() {
  return (
    <PhasePlaceholder
      icon={ListChecks}
      phase="Phase 5"
      title="File d'attente"
      description="Suivi en direct des publications en attente, en cours, publiées, en erreur ou annulées."
    />
  );
}
