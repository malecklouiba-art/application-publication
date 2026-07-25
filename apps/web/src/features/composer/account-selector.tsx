'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useComposerDraftStore } from '@/store/composer-draft-store';
import type { SocialAccountDto } from '@app/types';

export function AccountSelector({ accounts }: { accounts: SocialAccountDto[] }) {
  const socialAccountIds = useComposerDraftStore((state) => state.socialAccountIds);
  const toggleAccount = useComposerDraftStore((state) => state.toggleAccount);

  if (accounts.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        Aucun compte connecté — rendez-vous dans{' '}
        <Link href="/accounts" className="text-primary hover:underline">
          Comptes
        </Link>{' '}
        pour en connecter un.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {accounts.map((account) => {
        const isSelected = socialAccountIds.includes(account.id);
        return (
          <button
            key={account.id}
            type="button"
            onClick={() => toggleAccount(account.id)}
            className={cn(
              'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
              isSelected
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
            )}
          >
            @{account.username}
          </button>
        );
      })}
    </div>
  );
}
