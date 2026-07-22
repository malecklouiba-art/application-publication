'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ChevronsLeft, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/store/ui-store';
import { NAV_ITEMS, SETTINGS_ITEM } from './nav-items';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function Sidebar() {
  const pathname = usePathname();
  const isCollapsed = useUiStore((state) => state.isSidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 72 : 248 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="border-border bg-card/40 relative flex h-screen shrink-0 flex-col border-r"
    >
      <div className="flex h-14 items-center gap-2 px-4">
        <div className="bg-primary text-primary-foreground flex h-7 w-7 shrink-0 items-center justify-center rounded-md">
          <Sparkles className="h-4 w-4" />
        </div>
        {!isCollapsed && (
          <span className="truncate text-sm font-semibold tracking-tight">Scheduler</span>
        )}
      </div>

      <nav className="scrollbar-thin flex flex-1 flex-col gap-0.5 overflow-y-auto px-2 py-2">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          const link = (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
              {isActive && (
                <motion.span
                  layoutId="active-nav-pill"
                  className="bg-primary absolute inset-y-0 left-0 w-0.5 rounded-full"
                  transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                />
              )}
            </Link>
          );

          if (!isCollapsed) return link;

          return (
            <Tooltip key={item.href}>
              <TooltipTrigger asChild>{link}</TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          );
        })}
      </nav>

      <div className="border-border border-t p-2">
        <Link
          href={SETTINGS_ITEM.href}
          className={cn(
            'text-muted-foreground hover:bg-accent hover:text-accent-foreground flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
            pathname.startsWith(SETTINGS_ITEM.href) && 'bg-primary/10 text-primary',
          )}
        >
          <SETTINGS_ITEM.icon className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span className="truncate">{SETTINGS_ITEM.label}</span>}
        </Link>
        <button
          type="button"
          onClick={toggleSidebar}
          className="text-muted-foreground hover:bg-accent hover:text-accent-foreground mt-1 flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors"
        >
          <ChevronsLeft
            className={cn('h-4 w-4 shrink-0 transition-transform', isCollapsed && 'rotate-180')}
          />
          {!isCollapsed && <span>Réduire</span>}
        </button>
      </div>
    </motion.aside>
  );
}
