'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useCurrentUser } from '@/features/auth/use-auth';
import { useWorkspaceBootstrap } from '@/features/workspaces/use-workspaces';

function FullScreenSpinner() {
  return (
    <div className="bg-background flex h-screen w-full items-center justify-center">
      <Loader2 className="text-muted-foreground h-5 w-5 animate-spin" />
    </div>
  );
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const accessToken = useAuthStore((state) => state.accessToken);

  React.useEffect(() => {
    if (hasHydrated && !accessToken) {
      router.replace('/login');
    }
  }, [hasHydrated, accessToken, router]);

  if (!hasHydrated || !accessToken) {
    return <FullScreenSpinner />;
  }

  return <AuthenticatedShell>{children}</AuthenticatedShell>;
}

function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const { isLoading: isUserLoading } = useCurrentUser();
  const { isReady: isWorkspaceReady } = useWorkspaceBootstrap();

  if (isUserLoading || !isWorkspaceReady) {
    return <FullScreenSpinner />;
  }

  return <>{children}</>;
}
