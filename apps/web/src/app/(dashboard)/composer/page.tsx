import { PenSquare } from 'lucide-react';
import { PhasePlaceholder } from '@/features/dashboard/phase-placeholder';

export default function ComposerPage() {
  return (
    <PhasePlaceholder
      icon={PenSquare}
      phase="Phase 4"
      title="Studio de création"
      description="Éditeur de publication (texte, médias, hashtags, mentions, IA Gemini) relié en temps réel au panneau de prévisualisation à droite."
    />
  );
}
