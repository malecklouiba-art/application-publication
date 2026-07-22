'use client';

import { Loader2, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { SocialAccountDto, SocialPlatform } from '@app/types';
import { PLATFORM_LABELS } from '@app/types';
import { PLATFORM_ACCENT } from './platform-meta';
import { AccountRow } from './account-row';
import { useConnectSocialAccount } from './use-social-accounts';
import type { ConnectablePlatform } from '@/lib/api/social-accounts';

export function PlatformSection({
  platform,
  accounts,
  workspaceId,
}: {
  platform: SocialPlatform;
  accounts: SocialAccountDto[];
  workspaceId: string;
}) {
  const connect = useConnectSocialAccount(workspaceId);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${PLATFORM_ACCENT[platform]}`} />
          <CardTitle>{PLATFORM_LABELS[platform]}</CardTitle>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => connect.mutate(platform.toLowerCase() as ConnectablePlatform)}
          disabled={connect.isPending}
        >
          {connect.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Connecter
        </Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {accounts.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            Aucun compte {PLATFORM_LABELS[platform]} connecté.
          </p>
        ) : (
          accounts.map((account) => (
            <AccountRow key={account.id} account={account} workspaceId={workspaceId} />
          ))
        )}
      </CardContent>
    </Card>
  );
}
