import { Users2 } from 'lucide-react';
import { PhasePlaceholder } from '@/features/dashboard/phase-placeholder';

export default function AccountsPage() {
  return (
    <PhasePlaceholder
      icon={Users2}
      phase="Phase 3"
      title="Comptes connectés"
      description="Connexion OAuth officielle à Instagram, Facebook et Snapchat, avec support multi-comptes par réseau."
    />
  );
}
