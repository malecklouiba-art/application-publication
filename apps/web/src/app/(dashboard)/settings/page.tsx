import { Settings } from 'lucide-react';
import { PhasePlaceholder } from '@/features/dashboard/phase-placeholder';

export default function SettingsPage() {
  return (
    <PhasePlaceholder
      icon={Settings}
      phase="Phase 2"
      title="Paramètres"
      description="Espace de travail, membres et rôles, fuseau horaire, préférences de l'IA."
    />
  );
}
