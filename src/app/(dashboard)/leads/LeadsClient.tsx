"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search, Filter, TrendingUp, ArrowUpDown, Plus,
  Flame, Thermometer, Snowflake, ExternalLink, RefreshCw,
} from "lucide-react";
import { useLeadsStore } from "@/store/leadsStore";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import type { Lead, Priority, DealStage } from "@/lib/db/schema";

const PRIORITY_CONFIG: Record<Priority, { label: string; className: string; icon: typeof Flame }> = {
  hot: { label: "HOT", className: "badge-hot", icon: Flame },
  warm: { label: "WARM", className: "badge-warm", icon: Thermometer },
  cold: { label: "COLD", className: "badge-cold", icon: Snowflake },
};

const STAGE_LABELS: Record<DealStage, string> = {
  prospect: "Prospect",
  qualified: "Qualified",
  proposal: "Proposal",
  negotiation: "Negotiation",
  closed_won: "Won ✓",
  closed_lost: "Lost",
};

const ENRICHMENT_CONFIG = {
  complete: { label: "Enriched", color: "text-[hsl(var(--accent-emerald))]" },
  running: { label: "Enriching…", color: "text-[hsl(var(--accent-cyan))]" },
  pending: { label: "Pending", color: "text-[hsl(var(--text-muted))]" },
  failed: { label: "Failed", color: "text-[hsl(var(--accent-rose))]" },
};

function WinBar({ value }: { value: number }) {
  const color =
    value >= 70 ? "hsl(158,64%,52%)" :
    value >= 40 ? "hsl(213,82%,44%)" :
    "hsl(220,20%,40%)";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 rounded-full bg-[hsl(var(--bg-overlay))] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${value}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-xs font-semibold" style={{ color }}>{value}%</span>
    </div>
  );
}

export function LeadsClient({ initialLeads }: { initialLeads: Lead[] }) {
  const { setLeads, setFilter, filters } = useLeadsStore();
  const leads = useLeadsStore((state) => state.leads);
  const [searchInput, setSearchInput] = useState("");
  const [sortField, setSortField] = useState<keyof Lead>("updated_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  useEffect(() => { setLeads(initialLeads); }, [initialLeads, setLeads]);

  const handleSearch = (val: string) => {
    setSearchInput(val);
    setFilter({ search: val });
  };

  const handleSort = (field: keyof Lead) => {
    if (sortField === field) setSortDir((d) => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("desc"); }
  };

  const filteredLeads = useMemo(() => {
    let result = leads;
    const { priority, stage, search } = filters;

    if (priority) result = result.filter((lead) => lead.priority === priority);
    if (stage) result = result.filter((lead) => lead.stage === stage);
    if (search) {
      const term = search.toLowerCase();
      result = result.filter((lead) =>
        `${lead.first_name} ${lead.last_name} ${lead.company} ${lead.email}`.toLowerCase().includes(term)
      );
    }

    return result;
  }, [leads, filters]);

  const sorted = [...filteredLeads].sort((a, b) => {
    const av = a[sortField] ?? "";
    const bv = b[sortField] ?? "";
    const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
    return sortDir === "asc" ? cmp : -cmp;
  });

  return (
    <div className="p-6 max-w-[1500px] mx-auto">
      <section className="overflow-hidden rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]">
        <div className="flex flex-col gap-5 border-b border-[hsl(var(--border-subtle))] bg-[linear-gradient(180deg,hsl(var(--bg-surface)),hsl(var(--bg-base)))] p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold text-[hsl(var(--text-primary))]">Lead Intelligence</h2>
              <span className="rounded-md border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))] px-2 py-1 text-xs font-semibold text-[hsl(var(--text-secondary))]">
                {sorted.length} records
              </span>
            </div>
            <p className="mt-1 max-w-2xl text-sm text-[hsl(var(--text-muted))]">
              Search, prioritize, and inspect enriched prospects across every sales stage.
            </p>
          </div>
          <Link
            href="/leads/new"
            className="flex w-fit items-center gap-2 rounded-lg bg-[hsl(var(--brand))] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[hsl(var(--brand-dim))]"
          >
            <Plus className="h-4 w-4" />
            Add Lead
          </Link>
        </div>

        <div className="flex flex-col gap-3 border-b border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))] px-6 py-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-3 md:flex-row md:items-center">
            <div className="relative min-w-[260px] flex-1 xl:max-w-xl">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--text-muted))]" />
              <input
                type="text"
                placeholder="Search by name, company, or email"
                value={searchInput}
                onChange={(e) => handleSearch(e.target.value)}
                className="input-control pl-9"
              />
            </div>

            <div className="flex w-fit items-center gap-1 rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-base))] p-1">
              <span className="flex items-center gap-1.5 px-2 text-xs font-semibold text-[hsl(var(--text-muted))]">
                <Filter className="h-3.5 w-3.5" />
                Priority
              </span>
              {(["all", "hot", "warm", "cold"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setFilter({ priority: p === "all" ? undefined : p })}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                    (p === "all" && !filters.priority) || filters.priority === p
                      ? "bg-[hsl(var(--brand))] text-white"
                      : "text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--bg-surface))] hover:text-[hsl(var(--text-primary))]"
                  )}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-[hsl(var(--text-muted))]">
            <span className="rounded-md bg-[hsl(var(--bg-base))] px-2 py-1">{sorted.length} shown</span>
            <span className="rounded-md bg-[hsl(var(--bg-base))] px-2 py-1">{leads.length} total</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-base))]">
                {[
                  { key: "first_name" as keyof Lead, label: "Lead" },
                  { key: "company" as keyof Lead, label: "Company" },
                  { key: "priority" as keyof Lead, label: "Priority" },
                  { key: "win_probability" as keyof Lead, label: "Win Prob." },
                  { key: "stage" as keyof Lead, label: "Stage" },
                  { key: "deal_value" as keyof Lead, label: "Value" },
                  { key: "enrichment_status" as keyof Lead, label: "Enrichment" },
                  { key: "updated_at" as keyof Lead, label: "Updated" },
                ].map(({ key, label }) => (
                  <th
                    key={key}
                    onClick={() => handleSort(key)}
                    className="px-5 py-3 text-left text-[11px] font-semibold text-[hsl(var(--text-muted))] uppercase cursor-pointer hover:text-[hsl(var(--text-primary))] transition-colors select-none"
                  >
                    <span className="flex items-center gap-2">
                      {label}
                      <ArrowUpDown className={cn("w-3.5 h-3.5", sortField === key ? "text-[hsl(var(--brand))]" : "opacity-40")} />
                    </span>
                  </th>
                ))}
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border-subtle))]">
              {sorted.map((lead) => {
                const pc = PRIORITY_CONFIG[lead.priority];
                const Icon = pc.icon;
                const ec = ENRICHMENT_CONFIG[lead.enrichment_status];
                return (
                  <tr
                    key={lead.id}
                    className="hover:bg-[hsl(var(--bg-elevated))] transition-colors group"
                  >
                    {/* Lead */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[hsl(var(--brand-glow))] border border-[hsl(var(--border-subtle))] text-sm font-bold text-[hsl(var(--brand))] flex-shrink-0">
                          {lead.first_name[0]}{lead.last_name[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-[hsl(var(--text-primary))]">
                            {lead.first_name} {lead.last_name}
                          </p>
                          <p className="text-xs text-[hsl(var(--text-muted))] mt-0.5">{lead.email}</p>
                        </div>
                      </div>
                    </td>
                    {/* Company */}
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-sm text-[hsl(var(--text-primary))]">{lead.company}</p>
                      {lead.industry && <p className="text-xs text-[hsl(var(--text-muted))] mt-0.5">{lead.industry}</p>}
                    </td>
                    {/* Priority */}
                    <td className="px-5 py-3.5">
                      <span className={cn("flex items-center gap-1.5 w-fit text-xs font-bold px-2.5 py-1 rounded-lg", pc.className)}>
                        <Icon className="w-3.5 h-3.5" />
                        {pc.label}
                      </span>
                    </td>
                    {/* Win Prob */}
                    <td className="px-5 py-3.5">
                      <WinBar value={lead.win_probability} />
                    </td>
                    {/* Stage */}
                    <td className="px-5 py-3.5">
                      <span className="text-sm text-[hsl(var(--text-secondary))] font-medium">
                        {STAGE_LABELS[lead.stage]}
                      </span>
                    </td>
                    {/* Value */}
                    <td className="px-5 py-3.5">
                      <span className="text-sm font-semibold text-[hsl(var(--text-primary))]">
                        {lead.deal_value ? formatCurrency(lead.deal_value) : "—"}
                      </span>
                    </td>
                    {/* Enrichment */}
                    <td className="px-5 py-3.5">
                      <span className={cn("text-xs font-medium flex items-center gap-1.5", ec.color)}>
                        {lead.enrichment_status === "running" && <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />}
                        {ec.label}
                      </span>
                    </td>
                    {/* Updated */}
                    <td className="px-5 py-3.5">
                      <span className="text-xs text-[hsl(var(--text-muted))]">{formatDate(lead.updated_at)}</span>
                    </td>
                    {/* Actions */}
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/leads/${lead.id}`}
                        className="opacity-0 group-hover:opacity-100 flex items-center justify-center w-8 h-8 rounded-lg bg-[hsl(var(--bg-overlay))] text-[hsl(var(--text-muted))] hover:text-[hsl(var(--brand))] transition-all"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {sorted.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Search className="w-10 h-10 text-[hsl(var(--text-muted))] mb-3" />
              <p className="text-sm font-medium text-[hsl(var(--text-secondary))]">No leads match your filters</p>
              <p className="text-xs text-[hsl(var(--text-muted))] mt-1">Try a different search term or clear filters</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
