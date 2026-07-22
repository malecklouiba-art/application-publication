'use client';

import { Loader2, Unlink } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { SocialAccountDto } from '@app/types';
import { useDisconnectSocialAccount } from './use-social-accounts';

const STATUS_VARIANT = {
  CONNECTED: 'success',
  EXPIRED: 'destructive',
  ERROR: 'destructive',
  DISCONNECTED: 'outline',
} as const;

const STATUS_LABEL: Record<SocialAccountDto['status'], string> = {
  CONNECTED: 'Connecté',
  EXPIRED: 'Expiré',
  ERROR: 'Erreur',
  DISCONNECTED: 'Déconnecté',
};

export function AccountRow({
  account,
  workspaceId,
}: {
  account: SocialAccountDto;
  workspaceId: string;
}) {
  const disconnect = useDisconnectSocialAccount(workspaceId);

  return (
    <div className="border-border flex items-center gap-3 rounded-lg border px-3 py-2.5">
      <Avatar className="h-8 w-8">
        {account.avatarUrl && <AvatarImage src={account.avatarUrl} alt={account.username} />}
        <AvatarFallback>{account.username.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{account.displayName || account.username}</p>
        <p className="text-muted-foreground truncate text-sm">@{account.username}</p>
      </div>
      <Badge variant={STATUS_VARIANT[account.status]}>{STATUS_LABEL[account.status]}</Badge>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Déconnecter"
        onClick={() => disconnect.mutate(account.id)}
        disabled={disconnect.isPending}
      >
        {disconnect.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Unlink className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}
