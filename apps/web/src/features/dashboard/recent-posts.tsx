import type { PostDto } from '@app/types';
import { EmptyState } from './empty-state';
import { PostStatusBadge } from './post-status-badge';
import { History } from 'lucide-react';

export function RecentPosts({ posts }: { posts: PostDto[] }) {
  if (posts.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="Aucune publication pour le moment"
        description="Vos publications récentes apparaîtront ici une fois votre premier post créé."
      />
    );
  }

  return (
    <ul className="space-y-2">
      {posts.map((post) => (
        <li
          key={post.id}
          className="border-border flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5"
        >
          <p className="text-foreground truncate text-sm">{post.caption || 'Sans légende'}</p>
          <PostStatusBadge status={post.status} />
        </li>
      ))}
    </ul>
  );
}
