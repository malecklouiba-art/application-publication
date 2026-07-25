'use client';

import { Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AI_ACTIONS, AI_ACTION_LABELS, type AiAction } from '@app/types';
import { useComposerDraftStore } from '@/store/composer-draft-store';
import { useUiStore } from '@/store/ui-store';
import { useWorkspaceStore } from '@/store/workspace-store';
import { useGenerateAiText } from './use-composer';
import { ApiError } from '@/lib/api-client';

export function AiActionsMenu() {
  const caption = useComposerDraftStore((state) => state.caption);
  const setCaption = useComposerDraftStore((state) => state.setCaption);
  const media = useComposerDraftStore((state) => state.media);
  const previewPlatform = useUiStore((state) => state.previewPlatform);
  const workspaceId = useWorkspaceStore((state) => state.currentWorkspaceId);
  const generate = useGenerateAiText(workspaceId);

  function runAction(action: AiAction) {
    if (action === 'ANALYZE_MEDIA') {
      if (!media[0]) {
        window.alert('Ajoutez une image avant de demander une analyse.');
        return;
      }
      generate.mutate(
        { action, mediaId: media[0].id, text: caption || undefined },
        { onSuccess: ({ result }) => setCaption(result) },
      );
      return;
    }

    if ((action === 'GENERATE_CAPTION' || action === 'GENERATE_IDEAS') && !caption) {
      const topic = window.prompt('Sur quel thème ?');
      if (!topic) return;
      generate.mutate({ action, topic }, { onSuccess: ({ result }) => setCaption(result) });
      return;
    }

    if (!caption) {
      window.alert("Écrivez d'abord une légende à retravailler.");
      return;
    }

    generate.mutate(
      {
        action,
        text: caption,
        platform: action === 'OPTIMIZE_FOR_PLATFORM' ? previewPlatform : undefined,
      },
      { onSuccess: ({ result }) => setCaption(result) },
    );
  }

  return (
    <div className="relative">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" disabled={generate.isPending}>
            {generate.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            IA
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {AI_ACTIONS.map((action) => (
            <DropdownMenuItem key={action} onSelect={() => runAction(action)}>
              {AI_ACTION_LABELS[action]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {generate.isError && (
        <p className="text-destructive absolute right-0 top-full z-10 mt-1 w-64 text-right text-xs">
          {generate.error instanceof ApiError
            ? generate.error.message
            : "L'assistant IA n'a pas pu répondre."}
        </p>
      )}
    </div>
  );
}
