import type { LucideIcon } from 'lucide-react';

export type NavGroup = 'primary' | 'secondary';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  description: string;
  group: NavGroup;
}
