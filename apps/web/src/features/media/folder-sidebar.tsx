'use client';

import { Folder, Images, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export type FolderSelection = { type: 'all' } | { type: 'favorites' } | { type: 'folder'; name: string };

interface FolderSidebarProps {
  folders: string[];
  selection: FolderSelection;
  onSelect: (selection: FolderSelection) => void;
}

function isSame(a: FolderSelection, b: FolderSelection): boolean {
  if (a.type !== b.type) return false;
  if (a.type === 'folder' && b.type === 'folder') return a.name === b.name;
  return true;
}

export function FolderSidebar({ folders, selection, onSelect }: FolderSidebarProps) {
  return (
    <nav className="w-48 shrink-0 space-y-4">
      <div className="space-y-0.5">
        <SidebarItem
          icon={Images}
          label="Tous les médias"
          active={isSame(selection, { type: 'all' })}
          onClick={() => onSelect({ type: 'all' })}
        />
        <SidebarItem
          icon={Star}
          label="Favoris"
          active={isSame(selection, { type: 'favorites' })}
          onClick={() => onSelect({ type: 'favorites' })}
        />
      </div>

      {folders.length > 0 && (
        <div>
          <p className="text-muted-foreground px-2 pb-1 text-xs font-medium uppercase tracking-wide">
            Dossiers
          </p>
          <div className="space-y-0.5">
            {folders.map((folder) => (
              <SidebarItem
                key={folder}
                icon={Folder}
                label={folder}
                active={isSame(selection, { type: 'folder', name: folder })}
                onClick={() => onSelect({ type: 'folder', name: folder })}
              />
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}

function SidebarItem({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: typeof Folder;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2 truncate rounded-md px-2 py-1.5 text-left text-sm transition-colors',
        active
          ? 'bg-accent text-accent-foreground font-medium'
          : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground',
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="truncate">{label}</span>
    </button>
  );
}
