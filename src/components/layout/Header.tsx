"use client";

import { usePathname } from "next/navigation";
import { Search, Bell, Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "next-themes";
import { useUIStore } from "@/store/uiStore";
import { useAgentStore } from "@/store/agentStore";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/leads": "Leads",
  "/pipeline": "Pipeline",
  "/automations": "Automations",
  "/developer": "Developer Settings",
  "/settings": "Settings",
};

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const themes = [
    { value: "light", icon: Sun },
    { value: "dark", icon: Moon },
    { value: "system", icon: Monitor },
  ];

  return (
    <div className="flex items-center gap-0.5 p-1 rounded-lg bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))]">
      {themes.map(({ value, icon: Icon }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          className={cn(
            "flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200",
            theme === value
              ? "bg-[hsl(var(--brand))] text-white shadow-sm"
              : "text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]"
          )}
          aria-label={`${value} theme`}
        >
          <Icon className="w-4 h-4" />
        </button>
      ))}
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const { openOmnibox } = useUIStore();
  const { unreadCount, clearUnread } = useAgentStore();

  const title =
    Object.entries(PAGE_TITLES).find(
      ([key]) => key === "/" ? pathname === "/" : pathname.startsWith(key)
    )?.[1] ?? "NexusCRM";

  return (
    <header className="flex items-center justify-between h-[68px] px-6 border-b border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))] flex-shrink-0 z-10">
      {/* Page Title */}
      <div>
        <h1 className="text-lg font-semibold text-[hsl(var(--text-primary))]">{title}</h1>
        <p className="text-xs text-[hsl(var(--text-muted))]">
          Acme Corp · {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
        </p>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        {/* Omnibox trigger */}
        <button
          id="omnibox-trigger"
          onClick={openOmnibox}
          className={cn(
            "flex items-center gap-2 px-3.5 py-2 rounded-lg",
            "bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))]",
            "text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]",
            "hover:border-[hsl(var(--border-brand))]",
            "transition-all duration-200 text-sm group"
          )}
          aria-label="Open command palette"
        >
          <Search className="w-4 h-4" />
          <span className="hidden sm:inline text-sm">Search or ask AI...</span>
          <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[hsl(var(--bg-base))] border border-[hsl(var(--border-subtle))] text-[11px] font-mono text-[hsl(var(--text-muted))]">
            <span>⌘</span><span>K</span>
          </kbd>
        </button>

        {/* Notifications */}
        <button
          onClick={clearUnread}
          className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))] transition-all duration-200 hover:border-[hsl(var(--border-brand))]"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full bg-[hsl(var(--brand))] text-white text-[10px] font-bold animate-slide-up">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>

        {/* Theme toggle */}
        <ThemeToggle />

        {/* Avatar */}
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[hsl(var(--brand))] text-white text-sm font-bold cursor-pointer transition-transform duration-200">
          AC
        </div>
      </div>
    </header>
  );
}
