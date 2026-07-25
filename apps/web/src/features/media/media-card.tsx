'use client';

import { Star, Video } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MediaAssetDto } from '@app/types';

interface MediaCardProps {
  media: MediaAssetDto;
  onClick: () => void;
  onToggleFavorite: () => void;
}

export function MediaCard({ media, onClick, onToggleFavorite }: MediaCardProps) {
  return (
    <div className="group border-border bg-card relative aspect-square overflow-hidden rounded-lg border">
      <button type="button" onClick={onClick} className="block h-full w-full">
        {/* eslint-disable-next-line @next/next/no-img-element -- uploaded/localhost URLs */}
        <img
          src={media.thumbnailUrl ?? media.url}
          alt={media.altText ?? media.fileName}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
        />
      </button>

      {media.type === 'VIDEO' && (
        <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-black/60 px-1.5 py-0.5 text-white">
          <Video className="h-3 w-3" />
        </div>
      )}

      <button
        type="button"
        onClick={onToggleFavorite}
        aria-label={media.isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        className={cn(
          'absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-white transition-opacity',
          media.isFavorite ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
        )}
      >
        <Star className={cn('h-3.5 w-3.5', media.isFavorite && 'fill-current')} />
      </button>

      {media.tags.length > 0 && (
        <div className="absolute bottom-1.5 right-1.5 flex -space-x-1">
          {media.tags.slice(0, 3).map((tag) => (
            <span
              key={tag.id}
              className="border-background h-2.5 w-2.5 rounded-full border"
              style={{ backgroundColor: tag.color ?? '#9ca3af' }}
              title={tag.name}
            />
          ))}
        </div>
      )}
    </div>
  );
}
