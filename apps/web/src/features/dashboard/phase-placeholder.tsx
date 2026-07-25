import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface PhasePlaceholderProps {
  icon: LucideIcon;
  title: string;
  description: string;
  phase: string;
}

// Marks a route as scaffolded-but-not-yet-built, with the phase that owns
// it — keeps the roadmap visible in the product itself instead of a doc
// that drifts out of sync.
export function PhasePlaceholder({ icon: Icon, title, description, phase }: PhasePlaceholderProps) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <Card>
        <CardContent className="flex flex-col items-center gap-3 px-8 py-14 text-center">
          <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-xl">
            <Icon className="h-6 w-6" />
          </div>
          <Badge variant="secondary">{phase}</Badge>
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <p className="text-muted-foreground max-w-sm text-sm">{description}</p>
        </CardContent>
      </Card>
    </div>
  );
}
