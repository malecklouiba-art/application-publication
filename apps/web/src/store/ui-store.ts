import { create } from 'zustand';
import type { SocialPlatform } from '@app/types';

interface UiState {
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;

  // Drives the live preview panel: which network/format is being simulated.
  previewPlatform: SocialPlatform;
  setPreviewPlatform: (platform: SocialPlatform) => void;
}

export const useUiStore = create<UiState>((set) => ({
  isSidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),

  previewPlatform: 'INSTAGRAM',
  setPreviewPlatform: (platform) => set({ previewPlatform: platform }),
}));
