'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useWorkspaceStore } from '@/store/workspace-store';
import { useWorkspaceMembers, useWorkspaces } from '@/features/workspaces/use-workspaces';
import { MembersList } from '@/features/workspaces/members-list';
import { InviteMemberForm } from '@/features/workspaces/invite-member-form';

export default function SettingsPage() {
  const workspaceId = useWorkspaceStore((state) => state.currentWorkspaceId);
  const { data: workspaces } = useWorkspaces();
  const { data: members } = useWorkspaceMembers(workspaceId);

  const workspace = workspaces?.find((item) => item.id === workspaceId);

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-6 py-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Paramètres</h1>
        <p className="text-muted-foreground text-sm">Espace de travail, membres et rôles.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Espace de travail</CardTitle>
          <CardDescription>Nom et fuseau horaire par défaut.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p>
            <span className="text-muted-foreground">Nom : </span>
            {workspace?.name ?? '—'}
          </p>
          <p>
            <span className="text-muted-foreground">Fuseau horaire : </span>
            {workspace?.timezone ?? '—'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Membres</CardTitle>
          <CardDescription>Gérez qui a accès à cet espace de travail.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {workspaceId && <InviteMemberForm workspaceId={workspaceId} />}
          <Separator />
          {members && members.length > 0 ? (
            <MembersList members={members} />
          ) : (
            <p className="text-muted-foreground text-sm">Aucun membre à afficher.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
