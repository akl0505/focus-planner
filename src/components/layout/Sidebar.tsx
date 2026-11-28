import { Calendar, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types/navigation';
import { NAV_ITEMS } from '@/utils/navigation';

interface SidebarProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
}

const primaryItems = NAV_ITEMS.filter((item) => item.group === 'primary');
const secondaryItems = NAV_ITEMS.filter((item) => item.group === 'secondary');

function SidebarNavLink({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors duration-150',
          collapsed && 'justify-center px-2',
          isActive
            ? 'bg-accent font-medium text-accent-foreground'
            : 'text-muted-foreground hover:bg-secondary/80 hover:text-foreground',
        )
      }
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </NavLink>
  );
}

export function Sidebar({
  isCollapsed,
  isMobileOpen,
  onToggleCollapsed,
  onCloseMobile,
}: SidebarProps) {
  const renderNavContent = (collapsed: boolean, isMobile: boolean) => (
    <div className="flex h-full flex-col bg-surface text-foreground">
      {/* Brand header */}
      <div
        className={cn(
          'flex h-14 shrink-0 items-center border-b border-border px-3',
          collapsed ? 'justify-center' : 'justify-between',
        )}
      >
        <NavLink
          to="/"
          onClick={isMobile ? onCloseMobile : undefined}
          className="flex items-center gap-2.5 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Calendar className="h-4 w-4" aria-hidden="true" />
          </div>
          {!collapsed && (
            <span className="truncate text-sm font-semibold tracking-tight">
              Focus Planner
            </span>
          )}
        </NavLink>

        {isMobile ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="h-8 w-8 text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        ) : (
          !collapsed && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleCollapsed}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="h-7 w-7 text-muted-foreground"
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          )
        )}
      </div>

      {/* Primary navigation */}
      <nav
        aria-label="Main navigation"
        className="flex-1 space-y-1 overflow-y-auto px-2 py-3"
      >
        {primaryItems.map((item) => (
          <SidebarNavLink
            key={item.to}
            item={item}
            collapsed={collapsed}
            onNavigate={isMobile ? onCloseMobile : undefined}
          />
        ))}
      </nav>

      {/* Secondary navigation + expand trigger when collapsed */}
      <div className="shrink-0 space-y-1 px-2 py-3">
        <Separator className="mb-2" />
        {secondaryItems.map((item) => (
          <SidebarNavLink
            key={item.to}
            item={item}
            collapsed={collapsed}
            onNavigate={isMobile ? onCloseMobile : undefined}
          />
        ))}

        {!isMobile && collapsed && (
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="flex w-full items-center justify-center rounded-md px-2 py-2 text-muted-foreground transition-colors duration-150 hover:bg-secondary/80 hover:text-foreground"
          >
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 border-r border-border transition-[width] duration-200 ease-out lg:block',
          isCollapsed ? 'w-16' : 'w-60',
        )}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(isCollapsed, false)}</div>
      </aside>

      {/* Mobile drawer overlay */}
      <div
        className={cn(
          'fixed inset-0 z-40 lg:hidden',
          isMobileOpen ? 'pointer-events-auto' : 'pointer-events-none',
        )}
        aria-hidden={!isMobileOpen}
      >
        <div
          onClick={onCloseMobile}
          className={cn(
            'fixed inset-0 bg-black/40 transition-opacity duration-200',
            isMobileOpen ? 'opacity-100' : 'opacity-0',
          )}
        />
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-50 w-64 border-r border-border shadow-lg transition-transform duration-200 ease-out',
            isMobileOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          {renderNavContent(false, true)}
        </aside>
      </div>
    </>
  );
}
