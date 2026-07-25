'use client';

import { useMemo, useState } from 'react';
import { History } from 'lucide-react';
import { useWorkspaceStore } from '@/store/workspace-store';
import { usePosts } from '@/features/posts/use-posts';
import { PostRow } from '@/features/posts/post-row';
import { EmptyState } from '@/features/dashboard/empty-state';
import { Button } from '@/components/ui/button';
import {
  ENABLED_PLATFORMS,
  PLATFORM_LABELS,
  POST_STATUSES,
  POST_TYPES,
  type PostStatus,
  type PostType,
  type SocialPlatform,
} from '@app/types';

const STATUS_LABELS: Record<PostStatus, string> = {
  DRAFT: 'Brouillon',
  SCHEDULED: 'Programmé',
  PUBLISHING: 'Publication…',
  PUBLISHED: 'Publié',
  FAILED: 'Erreur',
  CANCELLED: 'Annulé',
};

const TYPE_LABELS: Record<PostType, string> = {
  POST: 'Post',
  STORY: 'Story',
  REEL: 'Reel',
};

const selectClassName =
  'border-input focus-visible:ring-ring h-9 rounded-lg border bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2';

interface HistoryFilters {
  platform: SocialPlatform | '';
  status: PostStatus | '';
  type: PostType | '';
  from: string;
  to: string;
}

const EMPTY_FILTERS: HistoryFilters = { platform: '', status: '', type: '', from: '', to: '' };

export default function HistoryPage() {
  const workspaceId = useWorkspaceStore((state) => state.currentWorkspaceId);
  const [filters, setFilters] = useState<HistoryFilters>(EMPTY_FILTERS);

  const apiFilters = useMemo(
    () => ({
      platform: filters.platform || undefined,
      status: filters.status || undefined,
      type: filters.type || undefined,
      from: filters.from ? new Date(filters.from).toISOString() : undefined,
      to: filters.to ? new Date(`${filters.to}T23:59:59`).toISOString() : undefined,
    }),
    [filters],
  );

  const { data: posts = [], isLoading } = usePosts(workspaceId, apiFilters);
  const hasActiveFilters = Object.values(filters).some(Boolean);

  const sortedPosts = useMemo(
    () =>
      [...posts].sort((a, b) => {
        const dateA = a.schedule?.scheduledAt ?? a.publishedAt ?? a.updatedAt;
        const dateB = b.schedule?.scheduledAt ?? b.publishedAt ?? b.updatedAt;
        return new Date(dateB).getTime() - new Date(dateA).getTime();
      }),
    [posts],
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-6 py-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Historique</h1>
        <p className="text-muted-foreground text-sm">
          Toutes vos publications, filtrables par réseau, date, statut et type.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={filters.platform}
          onChange={(event) =>
            setFilters((current) => ({
              ...current,
              platform: event.target.value as SocialPlatform | '',
            }))
          }
          className={selectClassName}
        >
          <option value="">Tous les réseaux</option>
          {ENABLED_PLATFORMS.map((platform) => (
            <option key={platform} value={platform}>
              {PLATFORM_LABELS[platform]}
            </option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={(event) =>
            setFilters((current) => ({ ...current, status: event.target.value as PostStatus | '' }))
          }
          className={selectClassName}
        >
          <option value="">Tous les statuts</option>
          {POST_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>

        <select
          value={filters.type}
          onChange={(event) =>
            setFilters((current) => ({ ...current, type: event.target.value as PostType | '' }))
          }
          className={selectClassName}
        >
          <option value="">Tous les formats</option>
          {POST_TYPES.map((type) => (
            <option key={type} value={type}>
              {TYPE_LABELS[type]}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filters.from}
          onChange={(event) => setFilters((current) => ({ ...current, from: event.target.value }))}
          className={selectClassName}
          aria-label="Depuis le"
        />
        <input
          type="date"
          value={filters.to}
          onChange={(event) => setFilters((current) => ({ ...current, to: event.target.value }))}
          className={selectClassName}
          aria-label="Jusqu'au"
        />

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={() => setFilters(EMPTY_FILTERS)}>
            Réinitialiser
          </Button>
        )}
      </div>

      {!isLoading && sortedPosts.length === 0 ? (
        <EmptyState
          icon={History}
          title="Aucun résultat"
          description={
            hasActiveFilters
              ? 'Aucune publication ne correspond à ces filtres.'
              : "Vos publications passées et à venir apparaîtront ici."
          }
        />
      ) : (
        <div className="space-y-2">
          {sortedPosts.map((post) => (
            <PostRow key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
