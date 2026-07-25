'use client';

import { Check, ChevronsUpDown, Layers } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useWorkspaces } from '@/features/workspaces/use-workspaces';
import { useWorkspaceStore } from '@/store/workspace-store';
import { cn } from '@/lib/utils';

export function WorkspaceSwitcher() {
  const { data: workspaces } = useWorkspaces();
  const currentWorkspaceId = useWorkspaceStore((state) => state.currentWorkspaceId);
  const setCurrentWorkspaceId = useWorkspaceStore((state) => state.setCurrentWorkspaceId);

  const current = workspaces?.find((workspace) => workspace.id === currentWorkspaceId);

  if (!workspaces || workspaces.length === 0) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="hover:bg-accent flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors"
        >
          <Layers className="text-muted-foreground h-4 w-4" />
          <span className="max-w-40 truncate">{current?.name ?? 'Espace de travail'}</span>
          <ChevronsUpDown className="text-muted-foreground h-3.5 w-3.5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel>Espaces de travail</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {workspaces.map((workspace) => (
          <DropdownMenuItem
            key={workspace.id}
            onSelect={() => setCurrentWorkspaceId(workspace.id)}
            className="justify-between"
          >
            <span className="truncate">{workspace.name}</span>
            {workspace.id === currentWorkspaceId && (
              <Check className={cn('text-primary h-4 w-4')} />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
