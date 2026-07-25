import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  CalendarDays,
  PenSquare,
  Users,
  Image as ImageIcon,
  FileEdit,
  ListChecks,
  History,
  Settings,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Calendrier', href: '/calendar', icon: CalendarDays },
  { label: 'Créer', href: '/composer', icon: PenSquare },
  { label: 'Comptes', href: '/accounts', icon: Users },
  { label: 'Médiathèque', href: '/media', icon: ImageIcon },
  { label: 'Brouillons', href: '/drafts', icon: FileEdit },
  { label: "File d'attente", href: '/queue', icon: ListChecks },
  { label: 'Historique', href: '/history', icon: History },
];

export const SETTINGS_ITEM: NavItem = { label: 'Paramètres', href: '/settings', icon: Settings };
