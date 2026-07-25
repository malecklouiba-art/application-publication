'use client';

import * as React from 'react';
import { Loader2, UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUploadMediaToLibrary } from './use-media';

export function UploadDropzone({
  workspaceId,
  folder,
}: {
  workspaceId: string | null;
  folder?: string;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDraggingOver, setIsDraggingOver] = React.useState(false);
  const upload = useUploadMediaToLibrary(workspaceId, folder);

  function uploadFiles(files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) {
      upload.mutate(file);
    }
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setIsDraggingOver(true);
      }}
      onDragLeave={() => setIsDraggingOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsDraggingOver(false);
        uploadFiles(event.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      className={cn(
        'border-border text-muted-foreground hover:bg-accent/40 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-6 py-8 text-center transition-colors',
        isDraggingOver && 'border-primary bg-accent/40',
      )}
    >
      {upload.isPending ? (
        <Loader2 className="h-6 w-6 animate-spin" />
      ) : (
        <UploadCloud className="h-6 w-6" />
      )}
      <p className="text-sm">
        <span className="text-foreground font-medium">Glissez vos fichiers ici</span> ou cliquez
        pour parcourir
      </p>
      <p className="text-xs">Images et vidéos, 25&nbsp;Mo maximum</p>

      {upload.isError && (
        <p className="text-destructive text-xs">Échec de l&apos;envoi d&apos;un fichier.</p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="hidden"
        onChange={(event) => {
          uploadFiles(event.target.files);
          event.target.value = '';
        }}
      />
    </div>
  );
}
