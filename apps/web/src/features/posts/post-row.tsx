'use client';

import { useRouter } from 'next/navigation';
import { Copy, MoreVertical, Repeat } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PLATFORM_ACCENT } from '@/features/accounts/platform-meta';
import { PostStatusBadge } from '@/features/dashboard/post-status-badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useWorkspaceStore } from '@/store/workspace-store';
import { useDuplicatePost } from './use-posts';
import type { PostDto } from '@app/types';

const TYPE_LABELS: Record<PostDto['type'], string> = {
  POST: 'Post',
  STORY: 'Story',
  REEL: 'Reel',
};

export function PostRow({ post }: { post: PostDto }) {
  const router = useRouter();
  const workspaceId = useWorkspaceStore((state) => state.currentWorkspaceId);
  const duplicate = useDuplicatePost(workspaceId);
  const platforms = [...new Set(post.targets.map((target) => target.socialAccount.platform))];
  const failedTarget = post.targets.find((target) => target.status === 'FAILED');
  const date = post.schedule?.scheduledAt ?? post.publishedAt;

  return (
    <div className="border-border hover:bg-accent/50 flex w-full flex-col gap-1.5 rounded-lg border px-3.5 py-3 transition-colors">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.push(`/composer?postId=${post.id}`)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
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
          {post.schedule?.isRecurring && (
            <Repeat className="text-muted-foreground h-3.5 w-3.5 shrink-0" aria-label="Récurrent" />
          )}
          <p className="truncate text-sm">{post.caption || 'Sans légende'}</p>
        </button>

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

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Actions"
                className="text-muted-foreground hover:bg-accent hover:text-accent-foreground flex h-7 w-7 items-center justify-center rounded-md"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => duplicate.mutate(post.id)}>
                <Copy className="h-4 w-4" />
                Dupliquer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      {failedTarget?.errorMessage && (
        <p className="text-destructive text-xs">{failedTarget.errorMessage}</p>
      )}
    </div>
  );
}
