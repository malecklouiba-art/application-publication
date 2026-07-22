'use client';

import { CalendarCheck, CalendarRange, Users2, AlertTriangle, Bell, History } from 'lucide-react';
import { StatCard } from '@/features/dashboard/stat-card';
import { EmptyState } from '@/features/dashboard/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-6 py-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Tableau de bord</h1>
        <p className="text-muted-foreground text-sm">Vue d&apos;ensemble de votre activité.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard index={0} label="Publications aujourd'hui" value={0} icon={CalendarCheck} />
        <StatCard index={1} label="Publications cette semaine" value={0} icon={CalendarRange} />
        <StatCard index={2} label="Comptes connectés" value={0} icon={Users2} />
        <StatCard index={3} label="Erreurs actives" value={0} icon={AlertTriangle} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Derniers posts</CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={History}
              title="Aucune publication pour le moment"
              description="Vos publications récentes apparaîtront ici une fois votre premier post créé."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={Bell}
              title="Aucune notification"
              description="Erreurs de publication, jetons expirés et confirmations apparaîtront ici."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
