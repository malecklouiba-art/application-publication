'use client';

import * as React from 'react';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useWorkspaceStore } from '@/store/workspace-store';
import { useComposerDraftStore } from '@/store/composer-draft-store';
import { useSocialAccounts } from '@/features/accounts/use-social-accounts';
import { FormatSelector } from '@/features/composer/format-selector';
import { AccountSelector } from '@/features/composer/account-selector';
import { MediaUploader } from '@/features/composer/media-uploader';
import { AiActionsMenu } from '@/features/composer/ai-actions-menu';
import { SchedulePicker } from '@/features/composer/schedule-picker';
import { useCreatePost, useLoadPostForEditing, useUpdatePost } from '@/features/composer/use-composer';
import { ApiError } from '@/lib/api-client';

const CAPTION_LIMIT = 2200;

export default function ComposerPage() {
  return (
    <Suspense fallback={null}>
      <ComposerPageContent />
    </Suspense>
  );
}

function ComposerPageContent() {
  const postId = useSearchParams().get('postId');
  const workspaceId = useWorkspaceStore((state) => state.currentWorkspaceId);
  const { data: accounts = [] } = useSocialAccounts(workspaceId);
  const { isLoading: isLoadingPost } = useLoadPostForEditing(workspaceId, postId);

  const draft = useComposerDraftStore();
  const createPost = useCreatePost();
  const updatePost = useUpdatePost(workspaceId, postId ?? '');
  const save = postId ? updatePost : createPost;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!workspaceId || draft.socialAccountIds.length === 0) return;

    const payload = {
      type: draft.type,
      caption: draft.caption || undefined,
      altText: draft.altText || undefined,
      location: draft.location || undefined,
      firstComment: draft.firstComment || undefined,
      mediaIds: draft.media.map((item) => item.id),
      socialAccountIds: draft.socialAccountIds,
      scheduledAt: draft.scheduledAt ?? undefined,
      timezone: draft.scheduledAt ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined,
      isRecurring: draft.scheduledAt ? draft.isRecurring : undefined,
      recurrenceFrequency: draft.scheduledAt && draft.isRecurring ? draft.recurrenceFrequency : undefined,
      recurrenceRule:
        draft.scheduledAt && draft.isRecurring && draft.recurrenceRule
          ? draft.recurrenceRule
          : undefined,
      recurrenceEndsAt:
        draft.scheduledAt && draft.isRecurring && draft.recurrenceEndsAt
          ? draft.recurrenceEndsAt
          : undefined,
    };

    if (postId) {
      updatePost.mutate(payload);
    } else {
      createPost.mutate({ workspaceId, ...payload });
    }
  }

  const canSubmit = Boolean(workspaceId) && draft.socialAccountIds.length > 0 && !save.isPending;

  if (isLoadingPost) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="text-muted-foreground h-5 w-5 animate-spin" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-6 py-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">
          {postId ? 'Modifier la publication' : 'Studio de création'}
        </h1>
        <p className="text-muted-foreground text-sm">
          Le rendu à droite se met à jour en temps réel pendant que vous écrivez.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Comptes destinataires</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <AccountSelector accounts={accounts} />
            <Separator />
            <FormatSelector accounts={accounts} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contenu</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <MediaUploader workspaceId={workspaceId} />

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="caption">Légende</Label>
                <AiActionsMenu />
              </div>
              <Textarea
                id="caption"
                rows={5}
                maxLength={CAPTION_LIMIT}
                value={draft.caption}
                onChange={(event) => draft.setCaption(event.target.value)}
                placeholder="Écrivez votre légende, ou laissez l'IA s'en charger…"
              />
              <p className="text-muted-foreground text-right text-xs">
                {draft.caption.length}/{CAPTION_LIMIT}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="altText">Texte alternatif</Label>
              <Input
                id="altText"
                value={draft.altText}
                onChange={(event) => draft.setAltText(event.target.value)}
                placeholder="Décrit le média pour l'accessibilité"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="location">Lieu</Label>
              <Input
                id="location"
                value={draft.location}
                onChange={(event) => draft.setLocation(event.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="firstComment">Premier commentaire</Label>
              <Textarea
                id="firstComment"
                rows={2}
                value={draft.firstComment}
                onChange={(event) => draft.setFirstComment(event.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Programmation</CardTitle>
          </CardHeader>
          <CardContent>
            <SchedulePicker />
          </CardContent>
        </Card>

        {save.isError && (
          <p className="text-destructive text-sm">
            {save.error instanceof ApiError ? save.error.message : 'Une erreur est survenue.'}
          </p>
        )}

        <Button type="submit" disabled={!canSubmit}>
          {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {postId
            ? 'Enregistrer les modifications'
            : draft.scheduledAt
              ? 'Programmer la publication'
              : 'Enregistrer le brouillon'}
        </Button>
      </form>
    </div>
  );
}
