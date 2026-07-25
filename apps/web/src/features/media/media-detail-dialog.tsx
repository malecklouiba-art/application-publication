'use client';

import * as React from 'react';
import { Loader2, Star, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useDeleteMedia, useUpdateMedia } from './use-media';
import { useTags } from '@/features/tags/use-tags';
import type { MediaAssetDto } from '@app/types';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

interface MediaDetailDialogProps {
  media: MediaAssetDto | null;
  workspaceId: string | null;
  folders: string[];
  onClose: () => void;
}

export function MediaDetailDialog({ media, workspaceId, folders, onClose }: MediaDetailDialogProps) {
  const { data: tags = [] } = useTags(workspaceId);
  const update = useUpdateMedia(workspaceId);
  const deleteMedia = useDeleteMedia(workspaceId);

  const [altText, setAltText] = React.useState('');
  const [folder, setFolder] = React.useState('');

  React.useEffect(() => {
    setAltText(media?.altText ?? '');
    setFolder(media?.folder ?? '');
  }, [media?.id, media?.altText, media?.folder]);

  if (!media) return null;

  const selectedTagIds = new Set(media.tags.map((tag) => tag.id));

  function toggleTag(tagId: string) {
    if (!media) return;
    const nextIds = selectedTagIds.has(tagId)
      ? media.tags.filter((tag) => tag.id !== tagId).map((tag) => tag.id)
      : [...selectedTagIds, tagId];
    update.mutate({ mediaId: media.id, input: { tagIds: nextIds } });
  }

  function handleDelete() {
    if (!media) return;
    if (!window.confirm('Supprimer définitivement ce média ?')) return;
    deleteMedia.mutate(media.id, { onSuccess: onClose });
  }

  return (
    <Dialog open={Boolean(media)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="truncate pr-6">{media.fileName}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="bg-muted flex aspect-square items-center justify-center overflow-hidden rounded-lg">
            {media.type === 'IMAGE' ? (
              // eslint-disable-next-line @next/next/no-img-element -- uploaded/localhost URLs
              <img src={media.url} alt={media.altText ?? ''} className="h-full w-full object-contain" />
            ) : (
              <video src={media.url} controls className="h-full w-full object-contain" />
            )}
          </div>

          <div className="space-y-3">
            <div className="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-xs">
              <span>{formatBytes(media.sizeBytes)}</span>
              {media.width && media.height && (
                <span>
                  {media.width}×{media.height}
                </span>
              )}
              <span>{media.mimeType}</span>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="media-alt-text">Texte alternatif</Label>
              <Textarea
                id="media-alt-text"
                value={altText}
                onChange={(event) => setAltText(event.target.value)}
                onBlur={() => {
                  if (altText !== (media.altText ?? '')) {
                    update.mutate({ mediaId: media.id, input: { altText } });
                  }
                }}
                rows={2}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="media-folder">Dossier</Label>
              <Input
                id="media-folder"
                list="media-folder-options"
                value={folder}
                placeholder="Aucun"
                onChange={(event) => setFolder(event.target.value)}
                onBlur={() => {
                  if (folder !== (media.folder ?? '')) {
                    update.mutate({ mediaId: media.id, input: { folder: folder || null } });
                  }
                }}
              />
              <datalist id="media-folder-options">
                {folders.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>

            {tags.length > 0 && (
              <div className="space-y-1.5">
                <Label>Tags</Label>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => {
                    const active = selectedTagIds.has(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleTag(tag.id)}
                        className={cn(
                          'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
                          active
                            ? 'border-transparent bg-primary/10 text-primary'
                            : 'border-border text-muted-foreground hover:bg-accent',
                        )}
                      >
                        {tag.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  update.mutate({
                    mediaId: media.id,
                    input: { isFavorite: !media.isFavorite },
                  })
                }
              >
                <Star className={cn('h-4 w-4', media.isFavorite && 'fill-current')} />
                {media.isFavorite ? 'Favori' : 'Ajouter aux favoris'}
              </Button>

              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                disabled={deleteMedia.isPending}
              >
                {deleteMedia.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                Supprimer
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
