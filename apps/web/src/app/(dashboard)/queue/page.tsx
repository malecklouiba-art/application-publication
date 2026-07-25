'use client';

import { useMemo } from 'react';
import { ListChecks } from 'lucide-react';
import { useWorkspaceStore } from '@/store/workspace-store';
import { usePosts } from '@/features/posts/use-posts';
import { PostRow } from '@/features/posts/post-row';
import { EmptyState } from '@/features/dashboard/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { PostDto, PostStatus } from '@app/types';

const QUEUE_SECTIONS: { status: PostStatus; title: string }[] = [
  { status: 'PUBLISHING', title: 'En cours' },
  { status: 'SCHEDULED', title: 'En attente' },
  { status: 'FAILED', title: 'Erreur' },
  { status: 'PUBLISHED', title: 'Publié' },
  { status: 'CANCELLED', title: 'Annulé' },
];

export default function QueuePage() {
  const workspaceId = useWorkspaceStore((state) => state.currentWorkspaceId);
  const { data: posts = [], isLoading } = usePosts(workspaceId);

  const byStatus = useMemo(() => {
    const grouped = new Map<PostStatus, PostDto[]>();
    for (const post of posts) {
      if (post.status === 'DRAFT') continue;
      const bucket = grouped.get(post.status) ?? [];
      bucket.push(post);
      grouped.set(post.status, bucket);
    }
    for (const bucket of grouped.values()) {
      bucket.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    }
    return grouped;
  }, [posts]);

  const totalQueued = QUEUE_SECTIONS.reduce(
    (sum, section) => sum + (byStatus.get(section.status)?.length ?? 0),
    0,
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-6 py-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">File d&apos;attente</h1>
        <p className="text-muted-foreground text-sm">
          Suivi en direct de vos publications, du planning jusqu&apos;à leur diffusion.
        </p>
      </div>

      {!isLoading && totalQueued === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="Aucune publication en file"
          description="Programmez une publication depuis le Studio de création pour la voir apparaître ici."
        />
      ) : (
        QUEUE_SECTIONS.map((section) => {
          const items = byStatus.get(section.status) ?? [];
          if (items.length === 0) return null;
          return (
            <Card key={section.status}>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>{section.title}</CardTitle>
                <Badge variant="secondary">{items.length}</Badge>
              </CardHeader>
              <CardContent className="space-y-2">
                {items.map((post) => (
                  <PostRow key={post.id} post={post} />
                ))}
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
