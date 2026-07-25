import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { PreviewPanel } from '@/components/layout/preview-panel';
import { AuthGuard } from '@/components/auth/auth-guard';

// The preview panel stays mounted across every dashboard route — per spec it
// must remain visible even while navigating away from the composer.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="flex h-screen w-full overflow-hidden">
        <Sidebar />
        <div className="flex h-screen flex-1 flex-col overflow-hidden">
          <Topbar />
          <main className="scrollbar-thin flex-1 overflow-y-auto">{children}</main>
        </div>
        <PreviewPanel />
      </div>
    </AuthGuard>
  );
}
