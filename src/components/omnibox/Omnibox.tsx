"use client";

import { useEffect, useCallback } from "react";
import { Command } from "cmdk";
import {
  Search,
  Users,
  GitBranch,
  Code2,
  Plus,
  Flame,
  ArrowRight,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import { useUIStore } from "@/store/uiStore";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";

interface OmniboxResult {
  id: string;
  type: string;
  title: string;
  subtitle?: string;
  badge?: string;
  href?: string;
}

interface OmniboxResponse {
  intent: string;
  label: string;
  results: OmniboxResult[];
}

const QUICK_ACTIONS = [
  { id: "new-lead", label: "Create New Lead", icon: Plus, href: "/leads/new" },
  { id: "pipeline", label: "View Pipeline", icon: GitBranch, href: "/pipeline" },
  { id: "leads", label: "Browse All Leads", icon: Users, href: "/leads" },
  { id: "developer", label: "Developer Settings", icon: Code2, href: "/developer" },
];

function BadgePill({ text }: { text: string }) {
  const colors: Record<string, string> = {
    HOT: "badge-hot",
    WARM: "badge-warm",
    COLD: "badge-cold",
  };
  return (
    <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded-md", colors[text] ?? "bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))]")}>
      {text}
    </span>
  );
}

export function Omnibox() {
  const { omniboxOpen, closeOmnibox } = useUIStore();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isAI, setIsAI] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [aiResults, setAiResults] = useState<OmniboxResponse | null>(null);
  const debounceRef = useRef<NodeJS.Timeout>(null);

  // Keyboard shortcut Cmd+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        omniboxOpen ? closeOmnibox() : useUIStore.getState().openOmnibox();
      }
      if (e.key === "Escape") closeOmnibox();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [omniboxOpen, closeOmnibox]);

  const handleQueryChange = useCallback((val: string) => {
    setQuery(val);

    // Detect natural language (longer queries or question-like)
    const isNL = val.length > 10 || /find|show|search|draft|create|hot|pipeline/i.test(val);
    setIsAI(isNL);

    if (isNL && val.trim()) {
      clearTimeout(debounceRef.current!);
      debounceRef.current = setTimeout(async () => {
        setIsLoading(true);
        try {
          const res = await fetch("/api/omnibox", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query: val }),
          });
          const data = await res.json();
          setAiResults(data);
        } catch {
          setAiResults(null);
        } finally {
          setIsLoading(false);
        }
      }, 400);
    } else {
      setAiResults(null);
    }
  }, []);

  const handleSelect = (href?: string) => {
    if (href) {
      router.push(href);
      closeOmnibox();
      setQuery("");
      setAiResults(null);
    }
  };

  const handleClose = () => {
    closeOmnibox();
    setQuery("");
    setAiResults(null);
  };

  if (!omniboxOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed left-1/2 top-[20%] -translate-x-1/2 z-50 w-full max-w-2xl px-4 animate-slide-up">
        <div className="glass-card overflow-hidden" style={{ boxShadow: "0 24px 60px rgba(15,23,42,0.24)" }}>
          <Command shouldFilter={!isAI} className="bg-transparent">
            {/* Input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[hsl(var(--border-subtle))]">
              {isLoading ? (
                <Loader2 className="w-4 h-4 text-[hsl(var(--brand))] animate-spin flex-shrink-0" />
              ) : isAI ? (
                <Sparkles className="w-4 h-4 text-[hsl(var(--brand))] flex-shrink-0 animate-pulse-glow" />
              ) : (
                <Search className="w-4 h-4 text-[hsl(var(--text-muted))] flex-shrink-0" />
              )}
              <Command.Input
                value={query}
                onValueChange={handleQueryChange}
                placeholder={isAI ? "Ask AI anything about your pipeline..." : "Search leads, pipeline, or type a command..."}
                autoFocus
                className="flex-1 bg-transparent text-[hsl(var(--text-primary))] placeholder:text-[hsl(var(--text-muted))] text-sm outline-none"
              />
              {query && (
                <button onClick={() => { setQuery(""); setAiResults(null); setIsAI(false); }} className="text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]">
                  <X className="w-4 h-4" />
                </button>
              )}
              <kbd className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] text-[10px] font-mono text-[hsl(var(--text-muted))]">
                ESC
              </kbd>
            </div>

            <Command.List className="max-h-96 overflow-y-auto p-2">
              {/* AI Results */}
              {isAI && aiResults && (
                <Command.Group heading={
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[hsl(var(--brand))] px-2 py-1">
                    <Sparkles className="w-3 h-3" />
                    {aiResults.label}
                  </span>
                }>
                  {aiResults.results.length === 0 && (
                    <Command.Empty>
                      <p className="text-center py-6 text-sm text-[hsl(var(--text-muted))]">No results found</p>
                    </Command.Empty>
                  )}
                  {aiResults.results.map((result) => (
                    <Command.Item
                      key={result.id}
                      value={result.id}
                      onSelect={() => handleSelect(result.href)}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-sm transition-all duration-150 hover:bg-[hsl(var(--bg-elevated))] aria-selected:bg-[hsl(var(--bg-elevated))] group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {result.type === "lead" && <Users className="w-4 h-4 text-[hsl(var(--text-muted))] flex-shrink-0" />}
                        {result.type === "action" && <ArrowRight className="w-4 h-4 text-[hsl(var(--brand))] flex-shrink-0" />}
                        {result.type === "opportunity" && <GitBranch className="w-4 h-4 text-[hsl(var(--text-muted))] flex-shrink-0" />}
                        <div className="min-w-0">
                          <p className="font-medium text-[hsl(var(--text-primary))] truncate">{result.title}</p>
                          {result.subtitle && <p className="text-xs text-[hsl(var(--text-muted))] truncate">{result.subtitle}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {result.badge && <BadgePill text={result.badge} />}
                        <ArrowRight className="w-3.5 h-3.5 text-[hsl(var(--text-muted))] opacity-0 group-aria-selected:opacity-100 transition-opacity" />
                      </div>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}

              {/* Quick Actions (shown when no AI query) */}
              {!isAI && (
                <>
                  <Command.Group heading={<span className="text-xs font-semibold text-[hsl(var(--text-muted))] px-2 py-1">Quick Actions</span>}>
                    {QUICK_ACTIONS.map(({ id, label, icon: Icon, href }) => (
                      <Command.Item
                        key={id}
                        value={label}
                        onSelect={() => handleSelect(href)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-sm transition-all duration-150 hover:bg-[hsl(var(--bg-elevated))] aria-selected:bg-[hsl(var(--bg-elevated))] group"
                      >
                        <Icon className="w-4 h-4 text-[hsl(var(--text-muted))] flex-shrink-0" />
                        <span className="text-[hsl(var(--text-primary))]">{label}</span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                  <Command.Group heading={<span className="text-xs font-semibold text-[hsl(var(--text-muted))] px-2 py-1">AI Suggestions</span>}>
                    {[
                      "Find high-value leads and draft follow-up",
                      "Show hot leads in negotiation stage",
                      "Create a new lead for TechCorp",
                    ].map((suggestion) => (
                      <Command.Item
                        key={suggestion}
                        value={suggestion}
                        onSelect={() => handleQueryChange(suggestion)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-sm transition-all duration-150 hover:bg-[hsl(var(--bg-elevated))] aria-selected:bg-[hsl(var(--bg-elevated))]"
                      >
                        <Sparkles className="w-4 h-4 text-[hsl(var(--brand))] flex-shrink-0" />
                        <span className="text-[hsl(var(--text-secondary))]">{suggestion}</span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                </>
              )}

              {!isAI && isLoading && (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-5 h-5 text-[hsl(var(--brand))] animate-spin" />
                </div>
              )}
            </Command.List>

            {/* Footer */}
            <div className="flex items-center gap-4 px-4 py-2 border-t border-[hsl(var(--border-subtle))] text-[10px] text-[hsl(var(--text-muted))]">
              <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 rounded bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] font-mono">↑↓</kbd> navigate</span>
              <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 rounded bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] font-mono">↵</kbd> open</span>
              <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 rounded bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] font-mono">ESC</kbd> close</span>
              <span className="ml-auto flex items-center gap-1 text-[hsl(var(--brand))]">
                <Sparkles className="w-3 h-3" />
                AI mode: {isAI ? "ON" : "OFF"}
              </span>
            </div>
          </Command>
        </div>
      </div>
    </>
  );
}
