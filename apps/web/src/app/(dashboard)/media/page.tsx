import { Image as ImageIcon } from 'lucide-react';
import { PhasePlaceholder } from '@/features/dashboard/phase-placeholder';

export default function MediaPage() {
  return (
    <PhasePlaceholder
      icon={ImageIcon}
      phase="Phase 6"
      title="Médiathèque"
      description="Bibliothèque de médias avec dossiers, tags, favoris, recherche instantanée et compression automatique."
    />
  );
}
