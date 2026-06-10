"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Users, Flame, DollarSign, Target, ArrowRight, TrendingUp } from "lucide-react";
import { LiveFeed } from "@/components/agents/LiveFeed";
import { Sparkline } from "@/components/charts/Sparkline";
import { useAgentStore } from "@/store/agentStore";
import { useLeadsStore } from "@/store/leadsStore";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import type { Lead, AgentEvent } from "@/lib/db/schema";

interface KPIs {
  totalLeads: number;
  hotLeads: number;
  pipelineValue: number;
  winRate: number;
  wonRevenue: number;
}

const SPARKLINE_MOCK = {
  leads: [12, 15, 11, 18, 22, 19, 25, 28, 24, 30, 28, 35],
  revenue: [40, 55, 48, 62, 71, 65, 80, 88, 82, 95, 91, 108],
  winRate: [40, 45, 42, 48, 52, 50, 55, 58, 54, 60, 57, 62],
};

const PRIORITY_CONFIG = {
  hot: { label: "HOT", className: "badge-hot" },
  warm: { label: "WARM", className: "badge-warm" },
  cold: { label: "COLD", className: "badge-cold" },
};

function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  sparkData,
  delay,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: typeof Users;
  color: string;
  sparkData: number[];
  delay: number;
}) {
  return (
    <div
      className="surface p-4 flex flex-col gap-3 hover:border-[hsl(var(--border-default))] transition-all duration-300 group animate-slide-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-[hsl(var(--text-muted))] uppercase tracking-wide">{title}</p>
          <p className="text-xl font-bold text-[hsl(var(--text-primary))] mt-1">{value}</p>
          <p className="text-xs text-[hsl(var(--text-secondary))] mt-0.5">{subtitle}</p>
        </div>
        <div
          className="flex items-center justify-center w-10 h-10 rounded-xl"
          style={{ background: `${color}18`, border: `1px solid ${color}30` }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
      </div>
      <Sparkline data={sparkData} color={color} height={32} />
    </div>
  );
}

export function DashboardClient({
  kpis,
  recentLeads,
  initialEvents,
}: {
  kpis: KPIs;
  recentLeads: Lead[];
  initialEvents: AgentEvent[];
}) {
  const { setEvents } = useAgentStore();
  const { setLeads } = useLeadsStore();

  useEffect(() => {
    setEvents(initialEvents);
    setLeads(recentLeads);
  }, []);

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <section className="overflow-hidden rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]">
        <div className="flex flex-col gap-5 border-b border-[hsl(var(--border-subtle))] bg-[linear-gradient(180deg,hsl(var(--bg-surface)),hsl(var(--bg-base)))] p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold text-[hsl(var(--text-primary))]">Revenue Command Center</h2>
              <span className="rounded-md border border-[hsla(var(--accent-emerald),0.2)] bg-[hsla(var(--accent-emerald),0.1)] px-2 py-1 text-xs font-semibold text-[hsl(var(--accent-emerald))]">
                Live
              </span>
            </div>
            <p className="mt-1 max-w-2xl text-sm text-[hsl(var(--text-muted))]">
              Monitor lead velocity, agent activity, and active pipeline health from one workspace.
            </p>
          </div>
          <Link
            href="/leads/new"
            className="flex w-fit items-center gap-2 rounded-lg bg-[hsl(var(--brand))] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[hsl(var(--brand-dim))]"
          >
            Add Lead
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* KPI Cards */}
      <section>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KPICard
            title="Total Leads"
            value={String(kpis.totalLeads)}
            subtitle="+3 this week"
            icon={Users}
            color="hsl(213, 82%, 44%)"
            sparkData={SPARKLINE_MOCK.leads}
            delay={0}
          />
          <KPICard
            title="Hot Leads"
            value={String(kpis.hotLeads)}
            subtitle="Requires attention"
            icon={Flame}
            color="hsl(354, 80%, 62%)"
            sparkData={SPARKLINE_MOCK.leads.map((v) => Math.floor(v * 0.4))}
            delay={75}
          />
          <KPICard
            title="Pipeline Value"
            value={formatCurrency(kpis.pipelineValue)}
            subtitle="Active opportunities"
            icon={DollarSign}
            color="hsl(158, 64%, 52%)"
            sparkData={SPARKLINE_MOCK.revenue}
            delay={150}
          />
          <KPICard
            title="Win Rate"
            value={`${kpis.winRate}%`}
            subtitle="Closed deal ratio"
            icon={Target}
            color="hsl(38, 92%, 60%)"
            sparkData={SPARKLINE_MOCK.winRate}
            delay={225}
          />
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Leads */}
        <div className="xl:col-span-2 surface overflow-hidden animate-slide-up delay-300">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[hsl(var(--border-subtle))]">
            <h2 className="text-sm font-semibold text-[hsl(var(--text-primary))]">Recent Leads</h2>
            <Link
              href="/leads"
              className="flex items-center gap-1 text-xs text-[hsl(var(--brand))] hover:underline transition-colors"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-[hsl(var(--border-subtle))]">
            {recentLeads.map((lead) => {
              const pc = PRIORITY_CONFIG[lead.priority];
              return (
                <Link
                  key={lead.id}
                  href={`/leads/${lead.id}`}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-[hsl(var(--bg-elevated))] transition-colors group"
                >
                  {/* Avatar */}
                  <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[hsl(var(--brand-glow))] border border-[hsl(var(--border-subtle))] text-sm font-bold text-[hsl(var(--brand))] flex-shrink-0">
                    {lead.first_name[0]}{lead.last_name[0]}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-[hsl(var(--text-primary))] truncate">
                        {lead.first_name} {lead.last_name}
                      </p>
                      <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded-md flex-shrink-0", pc.className)}>
                        {pc.label}
                      </span>
                    </div>
                    <p className="text-xs text-[hsl(var(--text-muted))] truncate">
                      {lead.company} · {lead.job_title}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-[hsl(var(--accent-emerald))]" />
                      <span className="text-xs font-semibold text-[hsl(var(--text-primary))]">
                        {lead.win_probability}%
                      </span>
                    </div>
                    {lead.deal_value && (
                      <span className="text-xs text-[hsl(var(--text-muted))]">
                        {formatCurrency(lead.deal_value)}
                      </span>
                    )}
                  </div>

                  <ArrowRight className="w-4 h-4 text-[hsl(var(--text-muted))] opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Live Agent Feed */}
        <div className="xl:col-span-1 h-[440px] animate-slide-up delay-300">
          <LiveFeed />
        </div>
      </section>

      {/* Pipeline Summary */}
      <section className="surface p-5 animate-slide-up delay-300">
        <h2 className="text-sm font-semibold text-[hsl(var(--text-primary))] mb-4">Pipeline at a Glance</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {(["Prospect", "Qualified", "Proposal", "Negotiation", "Closed Won", "Closed Lost"] as const).map(
            (stage, i) => {
              const stageKey = stage.toLowerCase().replace(" ", "_");
              const colors = [
                "hsl(220,20%,40%)",
                "hsl(188,100%,60%)",
                "hsl(213,82%,44%)",
                "hsl(38,92%,60%)",
                "hsl(158,64%,52%)",
                "hsl(354,80%,62%)",
              ];
              return (
                <div key={stage} className="elevated p-3 text-center">
                  <div
                    className="w-2 h-2 rounded-full mx-auto mb-2"
                    style={{ backgroundColor: colors[i] }}
                  />
                  <p className="text-[10px] text-[hsl(var(--text-muted))] uppercase tracking-wide">{stage}</p>
                  <p className="text-lg font-bold text-[hsl(var(--text-primary))] mt-0.5">
                    {recentLeads.filter((l) => l.stage === stageKey).length}
                  </p>
                </div>
              );
            }
          )}
        </div>
      </section>
    </div>
  );
}
