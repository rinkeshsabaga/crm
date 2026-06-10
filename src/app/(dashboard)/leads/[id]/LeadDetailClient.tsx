"use client";

import Link from "next/link";
import {
  ArrowLeft, Mail, Phone, Link2, Globe, Building2,
  TrendingUp, Flame, Thermometer, Snowflake, CheckCircle2,
  RefreshCw, Clock, MessageSquare, Zap, Star,
} from "lucide-react";
import { cn, formatCurrency, formatFullDate, formatDate } from "@/lib/utils";
import type { Lead, InteractionHistory } from "@/lib/db/schema";

const PRIORITY_CONFIG = {
  hot: { label: "HOT", className: "badge-hot", icon: Flame },
  warm: { label: "WARM", className: "badge-warm", icon: Thermometer },
  cold: { label: "COLD", className: "badge-cold", icon: Snowflake },
};

const STAGE_LABELS: Record<string, string> = {
  prospect: "Prospect",
  qualified: "Qualified",
  proposal: "Proposal",
  negotiation: "Negotiation",
  closed_won: "Closed Won",
  closed_lost: "Closed Lost",
};

const INTERACTION_ICONS: Record<string, typeof MessageSquare> = {
  email: Mail,
  call: Phone,
  meeting: Star,
  note: MessageSquare,
  enrichment: Zap,
  score_update: TrendingUp,
};

export function LeadDetailClient({ lead, history }: { lead: Lead; history: InteractionHistory[] }) {
  const pc = PRIORITY_CONFIG[lead.priority];
  const PIcon = pc.icon;

  return (
    <div className="p-6 max-w-[1200px] mx-auto space-y-6">
      {/* Breadcrumb */}
      <Link href="/leads" className="flex items-center gap-2 text-sm text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))] transition-colors w-fit">
        <ArrowLeft className="w-4 h-4" />
        Back to Leads
      </Link>

      <section className="overflow-hidden rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]">
        <div className="flex flex-col gap-5 border-b border-[hsl(var(--border-subtle))] bg-[linear-gradient(180deg,hsl(var(--bg-surface)),hsl(var(--bg-base)))] p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[hsl(var(--brand))] text-lg font-bold text-white">
              {lead.first_name[0]}{lead.last_name[0]}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold text-[hsl(var(--text-primary))]">
                  {lead.first_name} {lead.last_name}
                </h2>
                <span className={cn("rounded-md px-2 py-1 text-xs font-semibold", pc.className)}>{pc.label}</span>
              </div>
              <p className="mt-1 text-sm text-[hsl(var(--text-muted))]">
                {lead.job_title ?? "Contact"} at {lead.company}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]">
            <div className="border-r border-[hsl(var(--border-subtle))] px-4 py-3">
              <p className="text-[11px] font-semibold uppercase text-[hsl(var(--text-muted))]">Win probability</p>
              <p className="text-sm font-semibold text-[hsl(var(--text-primary))]">{lead.win_probability}%</p>
            </div>
            <div className="px-4 py-3">
              <p className="text-[11px] font-semibold uppercase text-[hsl(var(--text-muted))]">Deal value</p>
              <p className="text-sm font-semibold text-[hsl(var(--text-primary))]">
                {lead.deal_value ? formatCurrency(lead.deal_value) : "—"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left: Lead Info ── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Header Card */}
          <div className="surface p-6 animate-slide-up">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-[hsl(var(--brand-glow))] border border-[hsl(var(--border-subtle))] text-lg font-bold text-[hsl(var(--brand))]">
                  {lead.first_name[0]}{lead.last_name[0]}
                </div>
                <div>
                  <h1 className="text-lg font-bold text-[hsl(var(--text-primary))]">
                    {lead.first_name} {lead.last_name}
                  </h1>
                  <p className="text-sm text-[hsl(var(--text-secondary))]">{lead.job_title}</p>
                  <p className="text-sm text-[hsl(var(--text-muted))]">{lead.company}</p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <span className={cn("flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-xl", pc.className)}>
                  <PIcon className="w-3.5 h-3.5" />
                  {pc.label}
                </span>
                <span className="text-xs text-[hsl(var(--text-muted))]">
                  {STAGE_LABELS[lead.stage]}
                </span>
              </div>
            </div>

            {/* Win Probability */}
            <div className="mt-5 p-4 rounded-xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))]">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[hsl(var(--accent-emerald))]" />
                  <span className="text-sm font-medium text-[hsl(var(--text-primary))]">Win Probability</span>
                </div>
                <span className="text-2xl font-bold text-[hsl(var(--accent-emerald))]">
                  {lead.win_probability}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[hsl(var(--bg-overlay))] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${lead.win_probability}%`,
                    background: lead.win_probability >= 70
                      ? "hsl(158,64%,52%)"
                      : lead.win_probability >= 40
                      ? "hsl(213,82%,44%)"
                      : "hsl(220,20%,40%)",
                  }}
                />
              </div>
            </div>

            {/* Contact + Links */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              {lead.email && (
                <a href={`mailto:${lead.email}`} className="flex items-center gap-2 text-sm text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--brand))] transition-colors">
                  <Mail className="w-4 h-4" />
                  <span className="truncate">{lead.email}</span>
                </a>
              )}
              {lead.phone && (
                <a href={`tel:${lead.phone}`} className="flex items-center gap-2 text-sm text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--brand))] transition-colors">
                  <Phone className="w-4 h-4" />
                  {lead.phone}
                </a>
              )}
              {lead.linkedin_url && (
                <a href={lead.linkedin_url} target="_blank" rel="noopener" className="flex items-center gap-2 text-sm text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--brand))] transition-colors">
                  <Link2 className="w-4 h-4" />
                  LinkedIn Profile
                </a>
              )}
              {lead.website && (
                <a href={lead.website} target="_blank" rel="noopener" className="flex items-center gap-2 text-sm text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--brand))] transition-colors">
                  <Globe className="w-4 h-4" />
                  Website
                </a>
              )}
            </div>
          </div>

          {/* Company Details */}
          <div className="surface p-5 animate-slide-up delay-75">
            <h2 className="text-sm font-semibold text-[hsl(var(--text-primary))] mb-4 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[hsl(var(--brand))]" />
              Company Intelligence
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Company", value: lead.company },
                { label: "Industry", value: lead.industry ?? "—" },
                { label: "Company Size", value: lead.company_size ?? "—" },
                { label: "Deal Value", value: lead.deal_value ? formatCurrency(lead.deal_value) : "—" },
                { label: "Source", value: lead.source ?? "—" },
                { label: "Enrichment", value: lead.enrichment_status },
              ].map(({ label, value }) => (
                <div key={label} className="elevated p-3">
                  <p className="text-[10px] text-[hsl(var(--text-muted))] uppercase tracking-wide">{label}</p>
                  <p className="text-sm font-medium text-[hsl(var(--text-primary))] mt-0.5 capitalize">{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Tags */}
          {lead.tags.length > 0 && (
            <div className="surface p-5 animate-slide-up delay-150">
              <h2 className="text-sm font-semibold text-[hsl(var(--text-primary))] mb-3">Tags</h2>
              <div className="flex flex-wrap gap-2">
                {lead.tags.map((tag) => (
                  <span key={tag} className="px-2.5 py-1 rounded-lg bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] text-xs text-[hsl(var(--text-secondary))]">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {lead.notes && (
            <div className="surface p-5 animate-slide-up delay-150">
              <h2 className="text-sm font-semibold text-[hsl(var(--text-primary))] mb-3">Notes</h2>
              <p className="text-sm text-[hsl(var(--text-secondary))] leading-relaxed">{lead.notes}</p>
            </div>
          )}
        </div>

        {/* ── Right: Timeline ── */}
        <div className="surface overflow-hidden h-fit animate-slide-up delay-225">
          <div className="px-5 py-4 border-b border-[hsl(var(--border-subtle))]">
            <h2 className="text-sm font-semibold text-[hsl(var(--text-primary))]">Interaction History</h2>
          </div>
          <div className="p-4 space-y-1 max-h-[600px] overflow-y-auto">
            {history.length === 0 ? (
              <p className="text-sm text-[hsl(var(--text-muted))] text-center py-6">No interactions yet</p>
            ) : (
              history.map((item, i) => {
                const Icon = INTERACTION_ICONS[item.type] ?? MessageSquare;
                const isSystem = item.created_by === "system";
                return (
                  <div key={item.id} className="flex gap-3 group">
                    {/* Timeline line */}
                    <div className="flex flex-col items-center">
                      <div className={cn(
                        "flex items-center justify-center w-7 h-7 rounded-lg flex-shrink-0 mt-0.5",
                        isSystem
                          ? "bg-[hsl(var(--brand-glow))]"
                          : "bg-[hsl(var(--bg-elevated))]"
                      )}>
                        <Icon className={cn(
                          "w-3.5 h-3.5",
                          isSystem ? "text-[hsl(var(--brand))]" : "text-[hsl(var(--text-muted))]"
                        )} />
                      </div>
                      {i < history.length - 1 && (
                        <div className="w-px flex-1 mt-1 mb-1 bg-[hsl(var(--border-subtle))]" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="text-xs font-medium text-[hsl(var(--text-primary))] capitalize">
                          {item.type.replace("_", " ")}
                        </span>
                        <span className="text-[10px] text-[hsl(var(--text-muted))]">
                          {formatDate(item.created_at)}
                        </span>
                      </div>
                      <p className="text-xs text-[hsl(var(--text-secondary))] leading-relaxed">
                        {item.content}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
