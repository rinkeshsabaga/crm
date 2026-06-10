"use client";

import { FormEvent, type InputHTMLAttributes, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, DollarSign, Mail, Phone, Save, Tag, UserRound } from "lucide-react";
import type { DealStage, Priority } from "@/lib/db/schema";

const STAGES: { value: DealStage; label: string }[] = [
  { value: "prospect", label: "Prospect" },
  { value: "qualified", label: "Qualified" },
  { value: "proposal", label: "Proposal" },
  { value: "negotiation", label: "Negotiation" },
  { value: "closed_won", label: "Closed Won" },
  { value: "closed_lost", label: "Closed Lost" },
];

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: "cold", label: "Cold" },
  { value: "warm", label: "Warm" },
  { value: "hot", label: "Hot" },
];

export function LeadCreateClient() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSaving(true);

    const form = new FormData(event.currentTarget);
    const tags = String(form.get("tags") ?? "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const body = {
      first_name: String(form.get("first_name") ?? "").trim(),
      last_name: String(form.get("last_name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim() || undefined,
      company: String(form.get("company") ?? "").trim(),
      job_title: String(form.get("job_title") ?? "").trim() || undefined,
      industry: String(form.get("industry") ?? "").trim() || undefined,
      source: String(form.get("source") ?? "").trim() || undefined,
      stage: form.get("stage") as DealStage,
      priority: form.get("priority") as Priority,
      deal_value: Number(form.get("deal_value")) || undefined,
      notes: String(form.get("notes") ?? "").trim() || undefined,
      tags,
    };

    try {
      const response = await fetch("/api/v1/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-nexus-internal": "dashboard" },
        body: JSON.stringify(body),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Could not create lead");
      router.push(`/leads/${payload.data.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create lead");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1100px] space-y-6 p-6">
      <Link
        href="/leads"
        className="flex w-fit items-center gap-2 text-sm text-[hsl(var(--text-muted))] transition-colors hover:text-[hsl(var(--text-primary))]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Leads
      </Link>

      <form onSubmit={handleSubmit} className="overflow-hidden rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]">
        <div className="flex flex-col gap-5 border-b border-[hsl(var(--border-subtle))] bg-[linear-gradient(180deg,hsl(var(--bg-surface)),hsl(var(--bg-base)))] p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[hsl(var(--brand))] text-white">
              <UserRound className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[hsl(var(--text-primary))]">Create Lead</h2>
              <p className="mt-1 max-w-2xl text-sm text-[hsl(var(--text-muted))]">
                Add a prospect and start enrichment, scoring, and pipeline tracking.
              </p>
            </div>
          </div>
          <span className="w-fit rounded-md border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))] px-3 py-2 text-xs font-semibold text-[hsl(var(--text-secondary))]">
            Required: name, email, company
          </span>
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-[1.25fr_0.75fr]">
          <section className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field icon={UserRound} label="First name" name="first_name" required />
              <Field label="Last name" name="last_name" required />
              <Field icon={Mail} label="Email" name="email" type="email" required />
              <Field icon={Phone} label="Phone" name="phone" />
              <Field icon={Building2} label="Company" name="company" required />
              <Field label="Job title" name="job_title" />
              <Field label="Industry" name="industry" />
              <Field label="Source" name="source" placeholder="Inbound, Referral, Conference" />
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase text-[hsl(var(--text-muted))]">
                Notes
              </span>
              <textarea
                name="notes"
                rows={5}
                className="w-full resize-none rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-elevated))] px-3 py-2.5 text-sm text-[hsl(var(--text-primary))] outline-none transition-colors focus:border-[hsl(var(--brand))]"
                placeholder="Context, buying signals, objections, next steps"
              />
            </label>
          </section>

          <aside className="space-y-5">
            <div className="elevated space-y-4 p-4">
              <Select label="Stage" name="stage" options={STAGES} defaultValue="prospect" />
              <Select label="Priority" name="priority" options={PRIORITIES} defaultValue="cold" />
              <Field icon={DollarSign} label="Deal value" name="deal_value" type="number" min="0" placeholder="45000" />
              <Field icon={Tag} label="Tags" name="tags" placeholder="enterprise, ai, partner" />
            </div>

            {error && (
              <div className="rounded-lg border border-[hsla(var(--status-hot),0.25)] bg-[hsla(var(--status-hot),0.08)] px-3 py-2 text-sm text-[hsl(var(--status-hot))]">
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              <Link
                href="/leads"
                className="rounded-lg px-4 py-2.5 text-sm font-medium text-[hsl(var(--text-secondary))] transition-colors hover:text-[hsl(var(--text-primary))]"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 rounded-lg bg-[hsl(var(--brand))] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[hsl(var(--brand-dim))] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {isSaving ? "Saving..." : "Save Lead"}
              </button>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}

function Field({
  icon: Icon,
  label,
  name,
  type = "text",
  ...props
}: {
  icon?: typeof UserRound;
  label: string;
  name: string;
  type?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase text-[hsl(var(--text-muted))]">
        {label}
      </span>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--text-muted))]" />
        )}
        <input
          name={name}
          type={type}
          className={`w-full rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-elevated))] py-2.5 text-sm text-[hsl(var(--text-primary))] outline-none transition-colors placeholder:text-[hsl(var(--text-muted))] focus:border-[hsl(var(--brand))] ${
            Icon ? "pl-9 pr-3" : "px-3"
          }`}
          {...props}
        />
      </div>
    </label>
  );
}

function Select<T extends string>({
  label,
  name,
  options,
  defaultValue,
}: {
  label: string;
  name: string;
  options: { value: T; label: string }[];
  defaultValue: T;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase text-[hsl(var(--text-muted))]">
        {label}
      </span>
      <select
        name={name}
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-elevated))] px-3 py-2.5 text-sm text-[hsl(var(--text-primary))] outline-none transition-colors focus:border-[hsl(var(--brand))]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
