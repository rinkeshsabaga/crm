"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  GitBranch,
  Code2,
  Settings,
  Zap,
  ChevronLeft,
  ChevronRight,
  Building2,
  Workflow,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/uiStore";
import { useAgentStore } from "@/store/agentStore";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/pipeline", label: "Pipeline", icon: GitBranch },
  { href: "/automations", label: "Automations", icon: Workflow },
  { href: "/developer", label: "Developer", icon: Code2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const { events } = useAgentStore();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <aside
      className={cn(
        "relative flex flex-col h-screen transition-all duration-300 ease-in-out",
        "border-r border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]",
        sidebarCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Header */}
      <div
        className={cn(
          "flex items-center gap-4 px-6 h-[72px] relative border-b border-[hsl(var(--border-subtle))]",
          sidebarCollapsed && "justify-center px-0"
        )}
      >
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[hsl(var(--brand))] flex-shrink-0">
          <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
        </div>
        {!sidebarCollapsed && (
          <div className="animate-fade-in">
            <p className="text-base font-bold text-[hsl(var(--text-primary))] leading-none">
              NexusCRM
            </p>
            <p className="text-xs text-[hsl(var(--text-muted))] mt-0.5">Sales Workspace</p>
          </div>
        )}
      </div>

      {/* Workspace */}
      {!sidebarCollapsed && (
        <div className="mx-4 mt-4 p-3 elevated animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[hsl(var(--brand-glow))] flex-shrink-0">
              <Building2 className="w-4 h-4 text-[hsl(var(--brand))]" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[hsl(var(--text-primary))] truncate">
                Acme Corp
              </p>
              <p className="text-xs text-[hsl(var(--text-muted))]">Growth Plan</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              title={sidebarCollapsed ? label : undefined}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                "hover:bg-[hsl(var(--bg-elevated))] hover:text-[hsl(var(--text-primary))]",
                sidebarCollapsed && "justify-center px-0",
                active
                  ? "nav-active"
                  : "text-[hsl(var(--text-secondary))]"
              )}
            >
              <Icon
                className={cn(
                  "w-5 h-5 flex-shrink-0",
                  active ? "text-[hsl(var(--brand))]" : "text-[hsl(var(--text-muted))]"
                )}
                strokeWidth={active ? 2.5 : 2}
              />
              {!sidebarCollapsed && (
                <span className="animate-fade-in">{label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Live Activity Indicator */}
      {!sidebarCollapsed && events.length > 0 && (
        <div className="mx-3 mb-3 p-3 elevated animate-slide-up">
          <div className="flex items-center gap-2 mb-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[hsl(var(--accent-emerald))] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[hsl(var(--accent-emerald))]"></span>
            </span>
            <p className="text-xs font-semibold text-[hsl(var(--accent-emerald))]">Agents Active</p>
          </div>
          <p className="text-[11px] text-[hsl(var(--text-muted))] leading-snug line-clamp-2">
            {events[0]?.description ?? "Processing..."}
          </p>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        className={cn(
          "absolute -right-3 top-20 z-10",
          "flex items-center justify-center w-6 h-6 rounded-full",
          "bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-default))]",
          "text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]",
          "transition-all duration-200 hover:scale-110"
        )}
        aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {sidebarCollapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </button>
    </aside>
  );
}
