'use client';

import { Bell, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ThemeToggle } from './theme-toggle';

export function Topbar() {
  return (
    <header className="border-border flex h-14 shrink-0 items-center gap-3 border-b px-5">
      <div className="relative w-full max-w-sm">
        <Search className="text-muted-foreground pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2" />
        <Input placeholder="Rechercher un post, un compte…" className="pl-8" />
      </div>

      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />
        <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
          <Bell className="h-4 w-4" />
          <span className="bg-primary absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full" />
        </Button>
        <Avatar className="ml-1">
          <AvatarFallback>ML</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
