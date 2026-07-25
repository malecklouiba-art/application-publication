'use client';

import { Suspense } from 'react';
import { ENABLED_PLATFORMS } from '@app/types';
import { useWorkspaceStore } from '@/store/workspace-store';
import { useSocialAccounts } from '@/features/accounts/use-social-accounts';
import { PlatformSection } from '@/features/accounts/platform-section';
import { ConnectStatusBanner } from '@/features/accounts/connect-status-banner';

export default function AccountsPage() {
  const workspaceId = useWorkspaceStore((state) => state.currentWorkspaceId);
  const { data: accounts = [] } = useSocialAccounts(workspaceId);

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-6 py-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Comptes</h1>
        <p className="text-muted-foreground text-sm">
          Connectez vos comptes Instagram, Facebook et Snapchat pour commencer à publier.
        </p>
      </div>

      <Suspense fallback={null}>
        <ConnectStatusBanner />
      </Suspense>

      {workspaceId &&
        ENABLED_PLATFORMS.map((platform) => (
          <PlatformSection
            key={platform}
            platform={platform}
            workspaceId={workspaceId}
            accounts={accounts.filter((account) => account.platform === platform)}
          />
        ))}
    </div>
  );
}
