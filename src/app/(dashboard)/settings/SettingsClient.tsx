"use client";

import { useState } from "react";
import {
  BadgeCheck,
  BrainCircuit,
  Building2,
  Check,
  ChevronRight,
  Globe2,
  KeyRound,
  Loader2,
  Mail,
  Save,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const agentOptions = [
  {
    id: "autoEnrich",
    label: "Auto-Enrichment",
    desc: "Populate company, industry, and social fields after a lead is created.",
    icon: Sparkles,
  },
  {
    id: "predictiveScore",
    label: "Predictive Scoring",
    desc: "Refresh win probability when lead context changes.",
    icon: BrainCircuit,
  },
  {
    id: "outreachQueue",
    label: "Outreach Queueing",
    desc: "Prepare follow-up tasks for hot leads that need attention.",
    icon: Workflow,
  },
  {
    id: "duplicateDetection",
    label: "Duplicate Detection",
    desc: "Flag matching email domains, names, and company records.",
    icon: ShieldCheck,
  },
] as const;

const teamMembers = [
  { name: "Alex Chen", email: "admin@acme.com", role: "Admin", initials: "AC", status: "Owner" },
  { name: "Sarah Park", email: "sarah@acme.com", role: "Member", initials: "SP", status: "Sales" },
  { name: "James Wilson", email: "james@acme.com", role: "Member", initials: "JW", status: "RevOps" },
];

type AgentSetting = (typeof agentOptions)[number]["id"];

export function SettingsClient() {
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [profile, setProfile] = useState({
    name: "Acme Corp",
    slug: "acme",
    plan: "Enterprise",
    email: "admin@acme.com",
    domain: "acme.com",
  });
  const [aiSettings, setAiSettings] = useState<Record<AgentSetting, boolean>>({
    autoEnrich: true,
    predictiveScore: true,
    outreachQueue: false,
    duplicateDetection: true,
  });

  const enabledAgents = Object.values(aiSettings).filter(Boolean).length;

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2600);
    }, 900);
  };

  const toggleAiSetting = (key: AgentSetting) => {
    setAiSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-6 p-6 pb-10">
      <div
        className={cn(
          "fixed right-6 top-6 z-50 flex items-center gap-3 rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))] px-4 py-3 text-[hsl(var(--text-primary))] shadow-lg transition-all duration-300",
          showToast ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0 pointer-events-none"
        )}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[hsla(var(--status-won),0.12)] text-[hsl(var(--status-won))]">
          <Check className="h-4 w-4" />
        </span>
        <span className="text-sm font-medium">Workspace settings saved</span>
      </div>

      <section className="overflow-hidden rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]">
        <div className="flex flex-col gap-5 border-b border-[hsl(var(--border-subtle))] bg-[linear-gradient(180deg,hsl(var(--bg-surface)),hsl(var(--bg-base)))] p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[hsl(var(--brand))] text-white">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold text-[hsl(var(--text-primary))]">Workspace Settings</h2>
                <span className="rounded-md border border-[hsla(var(--status-won),0.2)] bg-[hsla(var(--status-won),0.1)] px-2 py-1 text-xs font-semibold text-[hsl(var(--status-won))]">
                  Active
                </span>
              </div>
              <p className="mt-1 max-w-2xl text-sm text-[hsl(var(--text-muted))]">
                Keep workspace identity, AI behavior, and team access aligned for Acme Corp.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 overflow-hidden rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]">
            {[
              { label: "Plan", value: profile.plan },
              { label: "Agents", value: `${enabledAgents}/4` },
              { label: "Members", value: String(teamMembers.length) },
            ].map((item) => (
              <div key={item.label} className="min-w-[92px] border-r border-[hsl(var(--border-subtle))] px-4 py-3 last:border-r-0">
                <p className="text-[11px] font-semibold uppercase text-[hsl(var(--text-muted))]">{item.label}</p>
                <p className="mt-1 text-sm font-semibold text-[hsl(var(--text-primary))]">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 p-6 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <SettingsSection
              icon={Building2}
              title="Workspace Profile"
              action={<BadgeCheck className="h-4 w-4 text-[hsl(var(--status-won))]" />}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Organization name"
                  value={profile.name}
                  onChange={(value) => setProfile({ ...profile, name: value })}
                />
                <TextField
                  label="Workspace slug"
                  value={profile.slug}
                  prefix="nexuscrm.io/"
                  onChange={(value) => setProfile({ ...profile, slug: value })}
                />
                <TextField
                  label="Contact email"
                  type="email"
                  value={profile.email}
                  icon={Mail}
                  onChange={(value) => setProfile({ ...profile, email: value })}
                />
                <TextField
                  label="Primary domain"
                  value={profile.domain}
                  icon={Globe2}
                  onChange={(value) => setProfile({ ...profile, domain: value })}
                />
              </div>
            </SettingsSection>

            <SettingsSection
              icon={BrainCircuit}
              title="AI Agent Configuration"
              action={<span className="text-xs font-semibold text-[hsl(var(--brand))]">{enabledAgents} enabled</span>}
            >
              <div className="grid gap-3">
                {agentOptions.map(({ id, label, desc, icon: Icon }) => {
                  const isOn = aiSettings[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleAiSetting(id)}
                      className={cn(
                        "group flex items-center justify-between gap-4 rounded-lg border p-4 text-left transition-all",
                        isOn
                          ? "border-[hsla(var(--brand),0.25)] bg-[hsl(var(--brand-glow))]"
                          : "border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))] hover:border-[hsl(var(--border-default))]"
                      )}
                    >
                      <span className="flex min-w-0 items-start gap-3">
                        <span
                          className={cn(
                            "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border",
                            isOn
                              ? "border-[hsla(var(--brand),0.25)] bg-[hsl(var(--bg-surface))] text-[hsl(var(--brand))]"
                              : "border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))]"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-[hsl(var(--text-primary))]">{label}</span>
                          <span className="mt-0.5 block text-xs leading-5 text-[hsl(var(--text-muted))]">{desc}</span>
                        </span>
                      </span>
                      <Switch checked={isOn} />
                    </button>
                  );
                })}
              </div>
            </SettingsSection>
          </div>

          <aside className="space-y-6">
            <div className="rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))] p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-[hsl(var(--text-primary))]">Enterprise Workspace</p>
                  <p className="mt-1 text-xs text-[hsl(var(--text-muted))]">Multi-user CRM with agent workflows</p>
                </div>
                <span className="rounded-md bg-[hsl(var(--brand-glow))] px-2.5 py-1 text-xs font-semibold text-[hsl(var(--brand))]">
                  {profile.plan}
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  { icon: KeyRound, label: "API access", value: "Enabled" },
                  { icon: ShieldCheck, label: "Security scope", value: "Tenant isolated" },
                  { icon: Workflow, label: "Workflow engine", value: "Live" },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center justify-between rounded-lg bg-[hsl(var(--bg-base))] px-3 py-2.5">
                    <span className="flex items-center gap-2 text-sm text-[hsl(var(--text-secondary))]">
                      <Icon className="h-4 w-4 text-[hsl(var(--brand))]" />
                      {label}
                    </span>
                    <span className="text-xs font-semibold text-[hsl(var(--text-primary))]">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <SettingsSection
              icon={Users}
              title="Team Members"
              action={
                <button className="flex items-center gap-1 text-xs font-semibold text-[hsl(var(--brand))] hover:text-[hsl(var(--brand-dim))]">
                  Invite
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              }
            >
              <div className="divide-y divide-[hsl(var(--border-subtle))]">
                {teamMembers.map(({ name, email, role, initials, status }) => (
                  <div key={email} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--brand-glow))] text-sm font-bold text-[hsl(var(--brand))]">
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-[hsl(var(--text-primary))]">{name}</p>
                        <span className="rounded-md bg-[hsl(var(--bg-overlay))] px-1.5 py-0.5 text-[10px] font-semibold text-[hsl(var(--text-secondary))]">
                          {status}
                        </span>
                      </div>
                      <p className="truncate text-xs text-[hsl(var(--text-muted))]">{email}</p>
                    </div>
                    <span
                      className={cn(
                        "rounded-md border px-2 py-1 text-xs font-semibold",
                        role === "Admin"
                          ? "border-[hsla(var(--brand),0.2)] bg-[hsl(var(--brand-glow))] text-[hsl(var(--brand))]"
                          : "border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))] text-[hsl(var(--text-secondary))]"
                      )}
                    >
                      {role}
                    </span>
                  </div>
                ))}
              </div>
            </SettingsSection>
          </aside>
        </div>

        <div className="sticky bottom-0 flex items-center justify-between gap-4 border-t border-[hsl(var(--border-subtle))] bg-[hsla(var(--bg-surface),0.92)] px-6 py-4 backdrop-blur">
          <div>
            <p className="text-sm font-medium text-[hsl(var(--text-primary))]">Ready to apply changes?</p>
            <p className="text-xs text-[hsl(var(--text-muted))]">Updates affect this demo workspace immediately.</p>
          </div>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 rounded-lg bg-[hsl(var(--brand))] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[hsl(var(--brand-dim))] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </section>
    </div>
  );
}

function SettingsSection({
  icon: Icon,
  title,
  action,
  children,
}: {
  icon: LucideIcon;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]">
      <div className="flex items-center justify-between gap-3 border-b border-[hsl(var(--border-subtle))] px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[hsl(var(--brand-glow))] text-[hsl(var(--brand))]">
            <Icon className="h-4 w-4" />
          </span>
          <h3 className="text-sm font-semibold text-[hsl(var(--text-primary))]">{title}</h3>
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function TextField({
  label,
  value,
  onChange,
  prefix,
  type = "text",
  icon: Icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  type?: string;
  icon?: LucideIcon;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase text-[hsl(var(--text-muted))]">
        {label}
      </span>
      <div className="flex overflow-hidden rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-elevated))] transition-colors focus-within:border-[hsl(var(--brand))] focus-within:ring-1 focus-within:ring-[hsl(var(--brand))]">
        {prefix && (
          <span className="border-r border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-base))] px-3 py-2.5 text-sm text-[hsl(var(--text-muted))]">
            {prefix}
          </span>
        )}
        {Icon && (
          <span className="flex items-center pl-3 text-[hsl(var(--text-muted))]">
            <Icon className="h-4 w-4" />
          </span>
        )}
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            "min-w-0 flex-1 bg-transparent py-2.5 text-sm text-[hsl(var(--text-primary))] outline-none",
            Icon ? "px-2.5" : "px-3"
          )}
        />
      </div>
    </label>
  );
}

function Switch({ checked }: { checked: boolean }) {
  return (
    <span
      className={cn(
        "relative h-6 w-11 flex-shrink-0 rounded-full transition-colors",
        checked ? "bg-[hsl(var(--brand))]" : "bg-[hsl(var(--border-strong))]"
      )}
    >
      <span
        className={cn(
          "absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
          checked ? "translate-x-6" : "translate-x-1"
        )}
      />
    </span>
  );
}
