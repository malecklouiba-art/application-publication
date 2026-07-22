'use client';

import { cn } from '@/lib/utils';
import { useComposerDraftStore } from '@/store/composer-draft-store';
import { PLATFORM_POST_TYPES, POST_TYPES, type PostType, type SocialAccountDto } from '@app/types';

const FORMAT_LABELS: Record<PostType, string> = {
  POST: 'Publication',
  STORY: 'Story',
  REEL: 'Reel',
};

// Only formats compatible with every currently-selected destination account
// are selectable — matches the "chaque réseau n'affiche que les formats
// compatibles" requirement.
function availableFormats(accounts: SocialAccountDto[], selectedIds: string[]): PostType[] {
  const selected = accounts.filter((account) => selectedIds.includes(account.id));
  if (selected.length === 0) return [...POST_TYPES];

  return POST_TYPES.filter((type) =>
    selected.every((account) => PLATFORM_POST_TYPES[account.platform].includes(type)),
  );
}

export function FormatSelector({ accounts }: { accounts: SocialAccountDto[] }) {
  const type = useComposerDraftStore((state) => state.type);
  const setType = useComposerDraftStore((state) => state.setType);
  const socialAccountIds = useComposerDraftStore((state) => state.socialAccountIds);

  const formats = availableFormats(accounts, socialAccountIds);

  return (
    <div className="flex gap-1.5">
      {POST_TYPES.map((format) => {
        const disabled = !formats.includes(format);
        return (
          <button
            key={format}
            type="button"
            disabled={disabled}
            onClick={() => setType(format)}
            className={cn(
              'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
              disabled && 'cursor-not-allowed opacity-40',
              !disabled && type === format
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
            )}
          >
            {FORMAT_LABELS[format]}
          </button>
        );
      })}
    </div>
  );
}
