import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
        <div className="bg-muted text-muted-foreground flex h-10 w-10 items-center justify-center rounded-full">
          <Icon className="h-5 w-5" />
        </div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-muted-foreground max-w-xs text-sm">{description}</p>
      </CardContent>
    </Card>
  );
}
