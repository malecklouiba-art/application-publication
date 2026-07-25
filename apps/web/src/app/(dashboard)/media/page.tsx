'use client';

import { useMemo, useState } from 'react';
import { Image as ImageIcon, Search } from 'lucide-react';
import { useWorkspaceStore } from '@/store/workspace-store';
import { useFolders, useMedia, useUpdateMedia } from '@/features/media/use-media';
import { useTags } from '@/features/tags/use-tags';
import { FolderSidebar, type FolderSelection } from '@/features/media/folder-sidebar';
import { MediaCard } from '@/features/media/media-card';
import { MediaDetailDialog } from '@/features/media/media-detail-dialog';
import { UploadDropzone } from '@/features/media/upload-dropzone';
import { EmptyState } from '@/features/dashboard/empty-state';
import { Input } from '@/components/ui/input';
import type { MediaAssetDto } from '@app/types';

const selectClassName =
  'border-input focus-visible:ring-ring h-9 rounded-lg border bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2';

export default function MediaPage() {
  const workspaceId = useWorkspaceStore((state) => state.currentWorkspaceId);
  const [selection, setSelection] = useState<FolderSelection>({ type: 'all' });
  const [search, setSearch] = useState('');
  const [tagId, setTagId] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<MediaAssetDto | null>(null);

  const filters = useMemo(
    () => ({
      folder: selection.type === 'folder' ? selection.name : undefined,
      favorite: selection.type === 'favorites' || undefined,
      search: search || undefined,
      tagId: tagId || undefined,
    }),
    [selection, search, tagId],
  );

  const { data: media = [], isLoading } = useMedia(workspaceId, filters);
  const { data: folders = [] } = useFolders(workspaceId);
  const { data: tags = [] } = useTags(workspaceId);
  const update = useUpdateMedia(workspaceId);

  const currentFolder = selection.type === 'folder' ? selection.name : undefined;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-6 py-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Médiathèque</h1>
        <p className="text-muted-foreground text-sm">
          Dossiers, tags et favoris pour organiser vos images et vidéos.
        </p>
      </div>

      <UploadDropzone workspaceId={workspaceId} folder={currentFolder} />

      <div className="flex gap-6">
        <FolderSidebar folders={folders} selection={selection} onSelect={setSelection} />

        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-48 flex-1">
              <Search className="text-muted-foreground pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rechercher un média..."
                className="pl-8"
              />
            </div>
            {tags.length > 0 && (
              <select
                value={tagId}
                onChange={(event) => setTagId(event.target.value)}
                className={selectClassName}
              >
                <option value="">Tous les tags</option>
                {tags.map((tag) => (
                  <option key={tag.id} value={tag.id}>
                    {tag.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {!isLoading && media.length === 0 ? (
            <EmptyState
              icon={ImageIcon}
              title="Aucun média"
              description="Glissez une image ou une vidéo ci-dessus pour l'ajouter à votre médiathèque."
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {media.map((item) => (
                <MediaCard
                  key={item.id}
                  media={item}
                  onClick={() => setSelectedMedia(item)}
                  onToggleFavorite={() =>
                    update.mutate({
                      mediaId: item.id,
                      input: { isFavorite: !item.isFavorite },
                    })
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <MediaDetailDialog
        media={selectedMedia ? (media.find((item) => item.id === selectedMedia.id) ?? null) : null}
        workspaceId={workspaceId}
        folders={folders}
        onClose={() => setSelectedMedia(null)}
      />
    </div>
  );
}
