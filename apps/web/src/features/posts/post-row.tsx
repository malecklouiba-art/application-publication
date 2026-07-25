'use client';

import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { PLATFORM_ACCENT } from '@/features/accounts/platform-meta';
import { PostStatusBadge } from '@/features/dashboard/post-status-badge';
import type { PostDto } from '@app/types';

const TYPE_LABELS: Record<PostDto['type'], string> = {
  POST: 'Post',
  STORY: 'Story',
  REEL: 'Reel',
};

export function PostRow({ post }: { post: PostDto }) {
  const router = useRouter();
  const platforms = [...new Set(post.targets.map((target) => target.socialAccount.platform))];
  const failedTarget = post.targets.find((target) => target.status === 'FAILED');
  const date = post.schedule?.scheduledAt ?? post.publishedAt;

  return (
    <button
      type="button"
      onClick={() => router.push(`/composer?postId=${post.id}`)}
      className="border-border hover:bg-accent/50 flex w-full flex-col gap-1.5 rounded-lg border px-3.5 py-3 text-left transition-colors"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex shrink-0 -space-x-0.5">
            {platforms.map((platform) => (
              <span
                key={platform}
                className={cn(
                  'border-background h-2.5 w-2.5 rounded-full border',
                  PLATFORM_ACCENT[platform],
                )}
              />
            ))}
          </div>
          <span className="text-muted-foreground shrink-0 text-xs">{TYPE_LABELS[post.type]}</span>
          <p className="truncate text-sm">{post.caption || 'Sans légende'}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {date && (
            <span className="text-muted-foreground text-xs tabular-nums">
              {new Date(date).toLocaleString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
          <PostStatusBadge status={post.status} />
        </div>
      </div>
      {failedTarget?.errorMessage && (
        <p className="text-destructive text-xs">{failedTarget.errorMessage}</p>
      )}
    </button>
  );
}
