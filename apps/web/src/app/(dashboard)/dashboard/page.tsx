'use client';

import { CalendarCheck, CalendarRange, Users2, AlertTriangle } from 'lucide-react';
import { StatCard } from '@/features/dashboard/stat-card';
import { RecentPosts } from '@/features/dashboard/recent-posts';
import { NotificationsPanel } from '@/features/dashboard/notifications-panel';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWorkspaceStore } from '@/store/workspace-store';
import { useSocialAccounts } from '@/features/accounts/use-social-accounts';
import { usePosts } from '@/features/posts/use-posts';
import { isThisWeek, isToday } from '@/lib/date';

export default function DashboardPage() {
  const workspaceId = useWorkspaceStore((state) => state.currentWorkspaceId);
  const { data: posts = [] } = usePosts(workspaceId);
  const { data: accounts = [] } = useSocialAccounts(workspaceId);

  const postsToday = posts.filter(
    (post) => post.schedule && isToday(new Date(post.schedule.scheduledAt)),
  ).length;
  const postsThisWeek = posts.filter(
    (post) => post.schedule && isThisWeek(new Date(post.schedule.scheduledAt)),
  ).length;
  const failedPosts = posts.filter((post) => post.status === 'FAILED').length;
  const recentPosts = [...posts]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-6 py-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Tableau de bord</h1>
        <p className="text-muted-foreground text-sm">Vue d&apos;ensemble de votre activité.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          index={0}
          label="Publications aujourd'hui"
          value={postsToday}
          icon={CalendarCheck}
        />
        <StatCard
          index={1}
          label="Publications cette semaine"
          value={postsThisWeek}
          icon={CalendarRange}
        />
        <StatCard index={2} label="Comptes connectés" value={accounts.length} icon={Users2} />
        <StatCard index={3} label="Erreurs actives" value={failedPosts} icon={AlertTriangle} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Derniers posts</CardTitle>
          </CardHeader>
          <CardContent>
            <RecentPosts posts={recentPosts} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <NotificationsPanel />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
