'use client';

import type { ComponentType } from 'react';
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
import { ENABLED_PLATFORMS, PLATFORM_LABELS, type SocialPlatform } from '@app/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

// Phase 1: static, realistic mock frames per network so the panel's role in
// the layout is visible end-to-end. Phase 4 (Composer) wires this to live
// post content (caption, media, account identity) instead of placeholders.

function InstagramPreview() {
  return (
    <div className="border-border bg-card w-full overflow-hidden rounded-xl border">
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <Avatar className="h-8 w-8">
          <AvatarFallback>W</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <p className="text-sm font-semibold leading-none">votre_marque</p>
        </div>
        <MoreHorizontal className="text-muted-foreground h-4 w-4" />
      </div>
      <div className="from-muted to-muted/40 text-muted-foreground flex aspect-square items-center justify-center bg-gradient-to-br text-sm">
        Aperçu du média
      </div>
      <div className="flex items-center gap-3 px-3 pt-2.5">
        <Heart className="h-5 w-5" />
        <MessageCircle className="h-5 w-5" />
        <Send className="h-5 w-5" />
        <Bookmark className="ml-auto h-5 w-5" />
      </div>
      <div className="space-y-1 px-3 py-2.5">
        <p className="text-sm font-semibold">1 248 mentions J&apos;aime</p>
        <p className="text-sm">
          <span className="font-semibold">votre_marque</span>{' '}
          <span className="text-muted-foreground">Votre légende apparaîtra ici…</span>
        </p>
      </div>
    </div>
  );
}

function FacebookPreview() {
  return (
    <div className="border-border bg-card w-full overflow-hidden rounded-xl border">
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <Avatar className="h-9 w-9">
          <AvatarFallback>P</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <p className="text-sm font-semibold leading-none">Votre Page</p>
          <p className="text-muted-foreground mt-1 text-xs">À l&apos;instant · 🌐</p>
        </div>
        <MoreHorizontal className="text-muted-foreground h-4 w-4" />
      </div>
      <p className="text-muted-foreground px-3 pb-2.5 text-sm">Votre légende apparaîtra ici…</p>
      <div className="from-muted to-muted/40 text-muted-foreground flex aspect-video items-center justify-center bg-gradient-to-br text-sm">
        Aperçu du média
      </div>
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

function SnapchatPreview() {
  return (
    <div
      className="border-border relative w-full overflow-hidden rounded-2xl border bg-black"
      style={{ aspectRatio: '9 / 16' }}
    >
      <div className="absolute inset-x-0 top-0 flex gap-1 p-2">
        <div className="h-1 flex-1 rounded-full bg-white/80" />
      </div>
      <div className="absolute left-3 top-5 flex items-center gap-2">
        <Avatar className="h-7 w-7 border border-white/40">
          <AvatarFallback className="bg-white/10 text-white">S</AvatarFallback>
        </Avatar>
        <span className="text-xs font-semibold text-white">votre_marque</span>
      </div>
      <div className="flex h-full items-center justify-center text-sm text-white/60">
        Aperçu de la story
      </div>
    </div>
  );
}

const PREVIEW_BY_PLATFORM: Partial<Record<SocialPlatform, ComponentType>> = {
  INSTAGRAM: InstagramPreview,
  FACEBOOK: FacebookPreview,
  SNAPCHAT: SnapchatPreview,
};

export function PreviewPanel() {
  const previewPlatform = useUiStore((state) => state.previewPlatform);
  const setPreviewPlatform = useUiStore((state) => state.setPreviewPlatform);
  const ActivePreview = PREVIEW_BY_PLATFORM[previewPlatform] ?? InstagramPreview;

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
            key={previewPlatform}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <ActivePreview />
          </motion.div>
        </AnimatePresence>
      </div>
    </aside>
  );
}
