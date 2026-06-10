"use client";

import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  Plus,
  UserPlus,
  Webhook,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MOCK_AUTOMATIONS = [
  {
    id: "auto-1",
    name: "High Value Lead Assignment",
    description: "Assign HOT leads over $50k directly to senior SDRs.",
    trigger: { type: "Lead priority", value: "Hot + $50k" },
    action: { type: "Assign user", value: "Senior SDR Team", icon: UserPlus },
    active: true,
    runs: 42,
  },
  {
    id: "auto-2",
    name: "Closed Won Sync",
    description: "Send a webhook to ERP when a deal is marked closed won.",
    trigger: { type: "Deal stage", value: "Closed Won" },
    action: { type: "Webhook", value: "ERP Production", icon: Webhook },
    active: true,
    runs: 18,
  },
  {
    id: "auto-3",
    name: "Cold Lead Nurture",
    description: "Add cold leads to a marketing drip sequence.",
    trigger: { type: "Lead priority", value: "Cold" },
    action: { type: "Email sequence", value: "Q3 Nurture", icon: Mail },
    active: false,
    runs: 7,
  },
];

export function AutomationsClient() {
  const [automations, setAutomations] = useState(MOCK_AUTOMATIONS);
  const activeCount = automations.filter((automation) => automation.active).length;

  const toggleAutomation = (id: string) => {
    setAutomations((prev) => prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a)));
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-6 p-6 pb-10 animate-fade-in">
      <section className="overflow-hidden rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]">
        <div className="flex flex-col gap-5 border-b border-[hsl(var(--border-subtle))] bg-[linear-gradient(180deg,hsl(var(--bg-surface)),hsl(var(--bg-base)))] p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[hsl(var(--brand))] text-white">
              <Workflow className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold text-[hsl(var(--text-primary))]">Workflow Automations</h2>
                <span className="rounded-md border border-[hsla(var(--accent-emerald),0.2)] bg-[hsla(var(--accent-emerald),0.1)] px-2 py-1 text-xs font-semibold text-[hsl(var(--accent-emerald))]">
                  {activeCount} active
                </span>
              </div>
              <p className="mt-1 max-w-2xl text-sm text-[hsl(var(--text-muted))]">
                Route assignments, webhooks, and nurture actions from CRM events.
              </p>
            </div>
          </div>
          <button className="flex w-fit items-center gap-2 rounded-lg bg-[hsl(var(--brand))] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[hsl(var(--brand-dim))]">
            <Plus className="h-4 w-4" />
            Create Workflow
          </button>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[hsl(var(--border-subtle))] border-b border-[hsl(var(--border-subtle))] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { label: "Automations", value: automations.length, detail: "Configured flows" },
            { label: "Runs", value: automations.reduce((sum, item) => sum + item.runs, 0), detail: "Last 30 days" },
            { label: "Coverage", value: "Lead + Deal", detail: "Trigger surfaces" },
          ].map((item) => (
            <div key={item.label} className="px-6 py-4">
              <p className="text-[11px] font-semibold uppercase text-[hsl(var(--text-muted))]">{item.label}</p>
              <p className="mt-1 text-2xl font-semibold text-[hsl(var(--text-primary))]">{item.value}</p>
              <p className="mt-0.5 text-xs text-[hsl(var(--text-muted))]">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 p-6">
          {automations.map((auto) => {
            const ActionIcon = auto.action.icon;
            return (
              <article
                key={auto.id}
                className={cn(
                  "rounded-lg border bg-[hsl(var(--bg-surface))] p-5 transition-all hover:border-[hsl(var(--border-default))]",
                  auto.active ? "border-[hsl(var(--border-subtle))]" : "border-[hsl(var(--border-subtle))] opacity-70"
                )}
              >
                <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr_auto] lg:items-center">
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={cn(
                        "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg",
                        auto.active ? "bg-[hsl(var(--brand-glow))] text-[hsl(var(--brand))]" : "bg-[hsl(var(--bg-overlay))] text-[hsl(var(--text-muted))]"
                      )}
                    >
                      <Workflow className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-[hsl(var(--text-primary))]">{auto.name}</h3>
                        {auto.active && <CheckCircle2 className="h-4 w-4 text-[hsl(var(--accent-emerald))]" />}
                      </div>
                      <p className="mt-1 text-xs leading-5 text-[hsl(var(--text-muted))]">{auto.description}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <FlowStep label={`IF ${auto.trigger.type}`} value={auto.trigger.value} />
                    <ArrowRight className="h-4 w-4 text-[hsl(var(--text-muted))]" />
                    <FlowStep label={`THEN ${auto.action.type}`} value={auto.action.value} icon={ActionIcon} active />
                  </div>

                  <div className="flex items-center justify-between gap-4 lg:min-w-[150px] lg:justify-end">
                    <div className="text-left lg:text-right">
                      <p className="text-sm font-semibold text-[hsl(var(--text-primary))]">{auto.runs}</p>
                      <p className="text-[11px] text-[hsl(var(--text-muted))]">runs</p>
                    </div>
                    <button
                      onClick={() => toggleAutomation(auto.id)}
                      className={cn(
                        "relative h-6 w-11 rounded-full transition-colors",
                        auto.active ? "bg-[hsl(var(--brand))]" : "bg-[hsl(var(--border-strong))]"
                      )}
                      aria-label={auto.active ? "Disable automation" : "Enable automation"}
                    >
                      <span
                        className={cn(
                          "absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                          auto.active ? "translate-x-6" : "translate-x-1"
                        )}
                      />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function FlowStep({
  label,
  value,
  icon: Icon,
  active,
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  active?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border px-3 py-2.5",
        active
          ? "border-[hsla(var(--brand),0.22)] bg-[hsl(var(--brand-glow))]"
          : "border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-base))]"
      )}
    >
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-[hsl(var(--text-muted))]">
        {Icon && <Icon className="h-3.5 w-3.5 text-[hsl(var(--brand))]" />}
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-semibold text-[hsl(var(--text-primary))]">{value}</p>
    </div>
  );
}
