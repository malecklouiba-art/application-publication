'use client';

import * as React from 'react';
import { Loader2, Upload, X } from 'lucide-react';
import { useComposerDraftStore } from '@/store/composer-draft-store';
import { useUploadMedia } from './use-composer';

export function MediaUploader({ workspaceId }: { workspaceId: string | null }) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const media = useComposerDraftStore((state) => state.media);
  const removeMedia = useComposerDraftStore((state) => state.removeMedia);
  const upload = useUploadMedia(workspaceId);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) upload.mutate(file);
    event.target.value = '';
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {media.map((item) => (
          <div
            key={item.id}
            className="border-border group relative h-20 w-20 overflow-hidden rounded-lg border"
          >
            {item.type === 'IMAGE' ? (
              // eslint-disable-next-line @next/next/no-img-element -- uploaded/localhost URLs
              <img src={item.url} alt={item.altText ?? ''} className="h-full w-full object-cover" />
            ) : (
              <video src={item.url} className="h-full w-full object-cover" />
            )}
            <button
              type="button"
              onClick={() => removeMedia(item.id)}
              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
              aria-label="Retirer"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={upload.isPending || !workspaceId}
          className="border-border text-muted-foreground hover:bg-accent flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border border-dashed transition-colors disabled:pointer-events-none disabled:opacity-50"
        >
          {upload.isPending ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              <Upload className="h-5 w-5" />
              <span className="text-xs">Ajouter</span>
            </>
          )}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {upload.isError && (
        <p className="text-destructive text-sm">Échec de l&apos;envoi du média.</p>
      )}
    </div>
  );
}
