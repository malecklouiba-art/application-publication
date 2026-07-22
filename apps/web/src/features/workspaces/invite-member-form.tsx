'use client';

import * as React from 'react';
import { Loader2, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useInviteWorkspaceMember } from './use-workspaces';
import { ApiError } from '@/lib/api-client';
import type { WorkspaceRole } from '@app/types';

export function InviteMemberForm({ workspaceId }: { workspaceId: string }) {
  const [email, setEmail] = React.useState('');
  const [role, setRole] = React.useState<WorkspaceRole>('EDITOR');
  const inviteMutation = useInviteWorkspaceMember(workspaceId);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    inviteMutation.mutate(
      { email, role },
      {
        onSuccess: () => setEmail(''),
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
      <Input
        type="email"
        placeholder="email@exemple.com"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="flex-1"
      />
      <select
        value={role}
        onChange={(event) => setRole(event.target.value as WorkspaceRole)}
        className="border-input focus-visible:ring-ring h-9 rounded-lg border bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2"
      >
        <option value="ADMIN">Admin</option>
        <option value="EDITOR">Éditeur</option>
        <option value="VIEWER">Lecteur</option>
      </select>
      <Button type="submit" disabled={inviteMutation.isPending}>
        {inviteMutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <UserPlus className="h-4 w-4" />
        )}
        Inviter
      </Button>
      {inviteMutation.isError && (
        <p className="text-destructive text-sm sm:basis-full">
          {inviteMutation.error instanceof ApiError
            ? inviteMutation.error.message
            : 'Une erreur est survenue.'}
        </p>
      )}
    </form>
  );
}
