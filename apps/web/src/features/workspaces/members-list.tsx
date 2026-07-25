import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { WorkspaceMemberDto } from '@app/types';

const ROLE_LABELS: Record<WorkspaceMemberDto['role'], string> = {
  OWNER: 'Propriétaire',
  ADMIN: 'Admin',
  EDITOR: 'Éditeur',
  VIEWER: 'Lecteur',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0]![0]}${parts[parts.length - 1]![0]}` : parts[0]!.slice(0, 2);
}

export function MembersList({ members }: { members: WorkspaceMemberDto[] }) {
  return (
    <ul className="divide-border divide-y">
      {members.map((member) => (
        <li key={member.id} className="flex items-center gap-3 py-3">
          <Avatar>
            <AvatarFallback>{getInitials(member.user.name).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{member.user.name}</p>
            <p className="text-muted-foreground truncate text-sm">{member.user.email}</p>
          </div>
          <Badge variant="outline">{ROLE_LABELS[member.role]}</Badge>
        </li>
      ))}
    </ul>
  );
}
