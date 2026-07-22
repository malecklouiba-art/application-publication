'use client';

import type { ComponentType } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  MoreHorizontal,
  ThumbsUp,
  Share2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/store/ui-store';
import { useComposerDraftStore } from '@/store/composer-draft-store';
import { ENABLED_PLATFORMS, PLATFORM_LABELS, type SocialPlatform } from '@app/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface PreviewProps {
  caption?: string;
  mediaUrl?: string;
  username?: string;
}

function MediaFrame({ mediaUrl, className }: { mediaUrl?: string; className: string }) {
  if (mediaUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- arbitrary uploaded/localhost URLs, not worth Next/Image's remote-pattern setup for a preview thumbnail
    return <img src={mediaUrl} alt="" className={cn(className, 'object-cover')} />;
  }
  return (
    <div
      className={cn(
        className,
        'from-muted to-muted/40 text-muted-foreground flex items-center justify-center bg-gradient-to-br text-sm',
      )}
    >
      Aperçu du média
    </div>
  );
}

function InstagramFeedPreview({ caption, mediaUrl, username = 'votre_marque' }: PreviewProps) {
  return (
    <div className="border-border bg-card w-full overflow-hidden rounded-xl border">
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <Avatar className="h-8 w-8">
          <AvatarFallback>{username.slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <p className="text-sm font-semibold leading-none">{username}</p>
        </div>
        <MoreHorizontal className="text-muted-foreground h-4 w-4" />
      </div>
      <MediaFrame mediaUrl={mediaUrl} className="aspect-square w-full" />
      <div className="flex items-center gap-3 px-3 pt-2.5">
        <Heart className="h-5 w-5" />
        <MessageCircle className="h-5 w-5" />
        <Send className="h-5 w-5" />
        <Bookmark className="ml-auto h-5 w-5" />
      </div>
      <div className="space-y-1 px-3 py-2.5">
        <p className="text-sm font-semibold">1 248 mentions J&apos;aime</p>
        <p className="text-sm">
          <span className="font-semibold">{username}</span>{' '}
          <span className="text-muted-foreground">
            {caption || 'Votre légende apparaîtra ici…'}
          </span>
        </p>
      </div>
    </div>
  );
}

function FacebookFeedPreview({ caption, mediaUrl, username = 'Votre Page' }: PreviewProps) {
  return (
    <div className="border-border bg-card w-full overflow-hidden rounded-xl border">
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <Avatar className="h-9 w-9">
          <AvatarFallback>{username.slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <p className="text-sm font-semibold leading-none">{username}</p>
          <p className="text-muted-foreground mt-1 text-xs">À l&apos;instant · 🌐</p>
        </div>
        <MoreHorizontal className="text-muted-foreground h-4 w-4" />
      </div>
      <p className="text-muted-foreground px-3 pb-2.5 text-sm">
        {caption || 'Votre légende apparaîtra ici…'}
      </p>
      <MediaFrame mediaUrl={mediaUrl} className="aspect-video w-full" />
      <div className="border-border text-muted-foreground flex items-center justify-around border-t px-2 py-1.5 text-xs font-medium">
        <span className="flex items-center gap-1.5">
          <ThumbsUp className="h-4 w-4" /> J&apos;aime
        </span>
        <span className="flex items-center gap-1.5">
          <MessageCircle className="h-4 w-4" /> Commenter
        </span>
        <span className="flex items-center gap-1.5">
          <Share2 className="h-4 w-4" /> Partager
        </span>
      </div>
    </div>
  );
}

function StoryReelPreview({ caption, mediaUrl, username = 'votre_marque' }: PreviewProps) {
  return (
    <div
      className="border-border relative w-full overflow-hidden rounded-2xl border bg-black"
      style={{ aspectRatio: '9 / 16' }}
    >
      <div className="absolute inset-x-0 top-0 z-10 flex gap-1 p-2">
        <div className="h-1 flex-1 rounded-full bg-white/80" />
      </div>
      <div className="absolute left-3 top-5 z-10 flex items-center gap-2">
        <Avatar className="h-7 w-7 border border-white/40">
          {mediaUrl && <AvatarImage src={mediaUrl} alt="" />}
          <AvatarFallback className="bg-white/10 text-white">
            {username.slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span className="text-xs font-semibold text-white">{username}</span>
      </div>
      <MediaFrame mediaUrl={mediaUrl} className="h-full w-full" />
      {caption && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-10">
          <p className="text-sm text-white">{caption}</p>
        </div>
      )}
      {!mediaUrl && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-white/60">
          Aperçu de la story
        </div>
      )}
    </div>
  );
}

const FEED_PREVIEW_BY_PLATFORM: Partial<Record<SocialPlatform, ComponentType<PreviewProps>>> = {
  INSTAGRAM: InstagramFeedPreview,
  FACEBOOK: FacebookFeedPreview,
};

export function PreviewPanel() {
  const pathname = usePathname();
  const previewPlatform = useUiStore((state) => state.previewPlatform);
  const setPreviewPlatform = useUiStore((state) => state.setPreviewPlatform);

  const isComposer = pathname.startsWith('/composer');
  const draft = useComposerDraftStore();

  const liveProps: PreviewProps | undefined = isComposer
    ? { caption: draft.caption, mediaUrl: draft.media[0]?.url }
    : undefined;

  const usesVerticalFormat =
    previewPlatform === 'SNAPCHAT' ||
    (isComposer && (draft.type === 'STORY' || draft.type === 'REEL'));
  const ActivePreview = usesVerticalFormat
    ? StoryReelPreview
    : (FEED_PREVIEW_BY_PLATFORM[previewPlatform] ?? InstagramFeedPreview);

  return (
    <aside className="border-border bg-card/30 flex h-screen w-[380px] shrink-0 flex-col border-l">
      <div className="flex h-14 shrink-0 items-center px-4">
        <p className="text-sm font-semibold">Prévisualisation</p>
      </div>

      <div className="flex shrink-0 gap-1 px-4 pb-3">
        {ENABLED_PLATFORMS.map((platform) => (
          <button
            key={platform}
            type="button"
            onClick={() => setPreviewPlatform(platform)}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-colors',
              previewPlatform === platform
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
            )}
          >
            {PLATFORM_LABELS[platform]}
          </button>
        ))}
      </div>

      <div className="scrollbar-thin flex-1 overflow-y-auto px-4 pb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${previewPlatform}-${usesVerticalFormat}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <ActivePreview {...liveProps} />
          </motion.div>
        </AnimatePresence>
      </div>
    </aside>
  );
}
