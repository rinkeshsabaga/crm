"use client";

import { useEffect, useRef, useState } from "react";
import { useAgentStore } from "@/store/agentStore";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { AgentEvent, AgentEventType } from "@/lib/db/schema";
import {
  Sparkles,
  TrendingUp,
  Mail,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Wifi,
  WifiOff,
} from "lucide-react";

const EVENT_CONFIG: Record<AgentEventType, { icon: typeof Sparkles; color: string; bgColor: string }> = {
  enrichment_started: {
    icon: RefreshCw,
    color: "text-[hsl(var(--accent-cyan))]",
    bgColor: "bg-[hsla(188,100%,60%,0.1)]",
  },
  enrichment_complete: {
    icon: CheckCircle2,
    color: "text-[hsl(var(--accent-emerald))]",
    bgColor: "bg-[hsla(158,64%,52%,0.1)]",
  },
  score_updated: {
    icon: TrendingUp,
    color: "text-[hsl(var(--brand))]",
    bgColor: "bg-[hsl(var(--brand-glow))]",
  },
  outreach_queued: {
    icon: Mail,
    color: "text-[hsl(var(--accent-amber))]",
    bgColor: "bg-[hsla(38,92%,60%,0.1)]",
  },
  lead_created: {
    icon: Sparkles,
    color: "text-[hsl(var(--brand))]",
    bgColor: "bg-[hsl(var(--brand-glow))]",
  },
  lead_updated: {
    icon: AlertCircle,
    color: "text-[hsl(var(--text-secondary))]",
    bgColor: "bg-[hsl(var(--bg-elevated))]",
  },
};

function EventItem({ event, isNew }: { event: AgentEvent; isNew?: boolean }) {
  const config = EVENT_CONFIG[event.type] ?? EVENT_CONFIG.lead_updated;
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "flex items-start gap-3 p-3 rounded-lg border border-transparent transition-all duration-300",
        isNew
          ? "animate-slide-in-right bg-[hsl(var(--bg-elevated))] border-[hsl(var(--border-default))]"
          : "hover:bg-[hsl(var(--bg-elevated))]"
      )}
    >
      <div className={cn("flex items-center justify-center w-8 h-8 rounded-lg flex-shrink-0 mt-0.5", config.bgColor)}>
        <Icon
          className={cn("w-4 h-4", config.color, event.type === "enrichment_started" && "animate-spin-slow")}
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[hsl(var(--text-primary))] truncate">{event.title}</p>
          <span className="text-[10px] text-[hsl(var(--text-muted))] flex-shrink-0">{formatDate(event.created_at)}</span>
        </div>
        <p className="text-[11px] text-[hsl(var(--text-secondary))] leading-snug mt-0.5 line-clamp-2">
          {event.description}
        </p>
        {event.lead_name && (
          <span className="inline-block mt-1 px-1.5 py-0.5 rounded-md bg-[hsl(var(--bg-overlay))] text-[10px] text-[hsl(var(--text-muted))] border border-[hsl(var(--border-subtle))]">
            {event.lead_name}
          </span>
        )}
      </div>
    </div>
  );
}

export function LiveFeed() {
  const { events, setEvents, setConnected, isConnected } = useAgentStore();
  const [newEventIds, setNewEventIds] = useState<Set<string>>(new Set());
  const prevCountRef = useRef(0);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    const connect = () => {
      const es = new EventSource("/api/agents/events");
      eventSourceRef.current = es;

      es.onopen = () => setConnected(true);

      es.onmessage = (e) => {
        try {
          const incoming: AgentEvent[] = JSON.parse(e.data);
          setEvents(incoming);

          // Mark new events for animation
          if (incoming.length > prevCountRef.current) {
            const newIds = new Set(incoming.slice(0, incoming.length - prevCountRef.current).map((ev) => ev.id));
            setNewEventIds(newIds);
            setTimeout(() => setNewEventIds(new Set()), 2000);
          }
          prevCountRef.current = incoming.length;
        } catch {
          // ignore parse errors
        }
      };

      es.onerror = () => {
        setConnected(false);
        es.close();
        // Reconnect after 5s
        setTimeout(connect, 5000);
      };
    };

    connect();
    return () => {
      eventSourceRef.current?.close();
    };
  }, [setEvents, setConnected]);

  return (
    <div className="surface h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[hsl(var(--border-subtle))]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[hsl(var(--brand))]" />
          <h3 className="text-sm font-semibold text-[hsl(var(--text-primary))]">Agent Activity</h3>
        </div>
        <div className="flex items-center gap-1.5">
          {isConnected ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[hsl(var(--accent-emerald))] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[hsl(var(--accent-emerald))]"></span>
              </span>
              <Wifi className="w-3 h-3 text-[hsl(var(--accent-emerald))]" />
            </>
          ) : (
            <>
              <WifiOff className="w-3 h-3 text-[hsl(var(--accent-rose))]" />
              <span className="text-[10px] text-[hsl(var(--accent-rose))]">Reconnecting...</span>
            </>
          )}
        </div>
      </div>

      {/* Events list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {events.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-8 text-center">
            <div className="w-12 h-12 rounded-lg bg-[hsl(var(--bg-elevated))] flex items-center justify-center mb-3">
              <Sparkles className="w-6 h-6 text-[hsl(var(--text-muted))]" />
            </div>
            <p className="text-sm font-medium text-[hsl(var(--text-secondary))]">No agent activity yet</p>
            <p className="text-xs text-[hsl(var(--text-muted))] mt-1">Create a lead to start the AI workflow</p>
          </div>
        ) : (
          events.map((event) => (
            <EventItem
              key={event.id}
              event={event}
              isNew={newEventIds.has(event.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
