"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  AlertCircle,
  Check,
  ChevronRight,
  Code2,
  Copy,
  Key,
  Plus,
  Send,
  Shield,
  Terminal,
  Trash2,
  type LucideIcon,
  Zap,
} from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import type { ApiScope } from "@/lib/db/schema";

interface ApiKeyRecord {
  id: string;
  name: string;
  key_prefix: string;
  scope: ApiScope;
  is_active: boolean;
  usage_count: number;
  expires_at?: string;
  last_used_at?: string;
  created_at: string;
}

const SCOPE_CONFIG: Record<ApiScope, { label: string; description: string; className: string }> = {
  "lead:read": {
    label: "Read Only",
    description: "List and inspect leads without modifying data.",
    className: "text-[hsl(var(--accent-cyan))] bg-[hsla(var(--accent-cyan),0.1)] border-[hsla(var(--accent-cyan),0.22)]",
  },
  "lead:write": {
    label: "Write Only",
    description: "Create, update, and delete leads from trusted systems.",
    className: "text-[hsl(var(--accent-amber))] bg-[hsla(var(--accent-amber),0.1)] border-[hsla(var(--accent-amber),0.24)]",
  },
  "lead:read/write": {
    label: "Full Access",
    description: "Complete CRUD access to lead resources.",
    className: "text-[hsl(var(--accent-emerald))] bg-[hsla(var(--accent-emerald),0.1)] border-[hsla(var(--accent-emerald),0.22)]",
  },
};

const endpoints = [
  { method: "GET", path: "/api/v1/leads", scope: "lead:read", desc: "List leads" },
  { method: "POST", path: "/api/v1/leads", scope: "lead:write", desc: "Create lead" },
  { method: "GET", path: "/api/v1/leads/:id", scope: "lead:read", desc: "Inspect lead" },
  { method: "PATCH", path: "/api/v1/leads/:id", scope: "lead:write", desc: "Update fields" },
  { method: "DELETE", path: "/api/v1/leads/:id", scope: "lead:write", desc: "Delete lead" },
];

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))] px-2.5 py-2 text-xs font-semibold text-[hsl(var(--text-secondary))] transition-colors hover:text-[hsl(var(--brand))]"
      title={label}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-[hsl(var(--accent-emerald))]" /> : <Copy className="h-3.5 w-3.5" />}
      <span className="hidden sm:inline">{copied ? "Copied" : label}</span>
    </button>
  );
}

export function DeveloperClient() {
  const [keys, setKeys] = useState<ApiKeyRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyScope, setNewKeyScope] = useState<ApiScope>("lead:read");
  const [newKeyExpiry, setNewKeyExpiry] = useState("30");
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [playgroundKey, setPlaygroundKey] = useState("");
  const [playgroundResult, setPlaygroundResult] = useState<string | null>(null);
  const [playgroundLoading, setPlaygroundLoading] = useState(false);

  const activeKeys = keys.filter((key) => key.is_active).length;
  const totalUsage = keys.reduce((sum, key) => sum + key.usage_count, 0);

  const fetchKeys = async () => {
    setIsLoading(true);
    const res = await fetch("/api/developer/keys");
    const data = await res.json();
    setKeys(data.data ?? []);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const handleCreate = async () => {
    if (!newKeyName.trim()) return;
    setIsCreating(true);
    const res = await fetch("/api/developer/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newKeyName, scope: newKeyScope, expiresInDays: parseInt(newKeyExpiry) }),
    });
    const data = await res.json();
    if (data.data?.plaintext) {
      setGeneratedKey(data.data.plaintext);
      setPlaygroundKey(data.data.plaintext);
      setNewKeyName("");
      setShowCreateForm(false);
      await fetchKeys();
    }
    setIsCreating(false);
  };

  const handleRevoke = async (keyId: string) => {
    await fetch(`/api/developer/keys?id=${keyId}`, { method: "DELETE" });
    await fetchKeys();
  };

  const handlePlayground = async () => {
    if (!playgroundKey.trim()) return;
    setPlaygroundLoading(true);
    try {
      const res = await fetch("/api/v1/leads?limit=3", {
        headers: { Authorization: `Bearer ${playgroundKey}` },
      });
      const data = await res.json();
      setPlaygroundResult(JSON.stringify(data, null, 2));
    } catch (e) {
      setPlaygroundResult(`Error: ${String(e)}`);
    } finally {
      setPlaygroundLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-6 p-6 pb-10">
      <section className="overflow-hidden rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]">
        <div className="flex flex-col gap-5 border-b border-[hsl(var(--border-subtle))] bg-[linear-gradient(180deg,hsl(var(--bg-surface)),hsl(var(--bg-base)))] p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[hsl(var(--brand))] text-white">
              <Code2 className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold text-[hsl(var(--text-primary))]">Developer Settings</h2>
                <span className="rounded-md border border-[hsla(var(--accent-emerald),0.2)] bg-[hsla(var(--accent-emerald),0.1)] px-2 py-1 text-xs font-semibold text-[hsl(var(--accent-emerald))]">
                  API v1
                </span>
              </div>
              <p className="mt-1 max-w-2xl text-sm text-[hsl(var(--text-muted))]">
                Create scoped API keys, review available endpoints, and test requests against the demo tenant.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowCreateForm(true)}
            className="flex w-fit items-center gap-2 rounded-lg bg-[hsl(var(--brand))] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[hsl(var(--brand-dim))]"
          >
            <Plus className="h-4 w-4" />
            New API Key
          </button>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[hsl(var(--border-subtle))] border-b border-[hsl(var(--border-subtle))] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { label: "Active keys", value: String(activeKeys), detail: `${keys.length} total issued` },
            { label: "Scopes", value: "3", detail: "Read, write, full access" },
            { label: "Usage", value: String(totalUsage), detail: "Requests recorded" },
          ].map((item) => (
            <div key={item.label} className="px-6 py-4">
              <p className="text-[11px] font-semibold uppercase text-[hsl(var(--text-muted))]">{item.label}</p>
              <p className="mt-1 text-2xl font-semibold text-[hsl(var(--text-primary))]">{item.value}</p>
              <p className="mt-0.5 text-xs text-[hsl(var(--text-muted))]">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 p-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            {generatedKey && (
              <div className="rounded-lg border border-[hsla(var(--accent-emerald),0.25)] bg-[hsla(var(--accent-emerald),0.08)] p-4">
                <div className="flex items-start gap-3">
                  <Shield className="mt-0.5 h-5 w-5 flex-shrink-0 text-[hsl(var(--accent-emerald))]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[hsl(var(--accent-emerald))]">API Key Generated</p>
                    <p className="mt-0.5 text-xs text-[hsl(var(--text-secondary))]">Store this securely. It will not be shown again.</p>
                    <div className="mt-3 flex gap-2">
                      <code className="min-w-0 flex-1 rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))] px-3 py-2 text-xs font-mono text-[hsl(var(--accent-emerald))]">
                        {generatedKey}
                      </code>
                      <CopyButton text={generatedKey} />
                    </div>
                  </div>
                  <button onClick={() => setGeneratedKey(null)} className="text-[hsl(var(--text-muted))] transition-colors hover:text-[hsl(var(--text-primary))]">
                    ×
                  </button>
                </div>
              </div>
            )}

            {showCreateForm && (
              <Section icon={Plus} title="Create API Key">
                <div className="grid gap-4 md:grid-cols-3">
                  <Field label="Key name">
                    <input
                      value={newKeyName}
                      onChange={(e) => setNewKeyName(e.target.value)}
                      placeholder="Production sync"
                      className="input-control"
                    />
                  </Field>
                  <Field label="Scope">
                    <select value={newKeyScope} onChange={(e) => setNewKeyScope(e.target.value as ApiScope)} className="input-control">
                      <option value="lead:read">lead:read</option>
                      <option value="lead:write">lead:write</option>
                      <option value="lead:read/write">lead:read/write</option>
                    </select>
                  </Field>
                  <Field label="Expires">
                    <select value={newKeyExpiry} onChange={(e) => setNewKeyExpiry(e.target.value)} className="input-control">
                      <option value="30">30 days</option>
                      <option value="90">90 days</option>
                      <option value="365">1 year</option>
                      <option value="3650">No expiry</option>
                    </select>
                  </Field>
                </div>
                <div className="mt-4 rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-base))] p-3">
                  <span className={cn("inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold", SCOPE_CONFIG[newKeyScope].className)}>
                    <Shield className="h-3.5 w-3.5" />
                    {SCOPE_CONFIG[newKeyScope].label}
                  </span>
                  <p className="mt-2 text-xs text-[hsl(var(--text-muted))]">{SCOPE_CONFIG[newKeyScope].description}</p>
                </div>
                <div className="mt-4 flex items-center justify-end gap-2">
                  <button onClick={() => setShowCreateForm(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--text-primary))]">
                    Cancel
                  </button>
                  <button
                    onClick={handleCreate}
                    disabled={isCreating || !newKeyName.trim()}
                    className="rounded-lg bg-[hsl(var(--brand))] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[hsl(var(--brand-dim))] disabled:opacity-60"
                  >
                    {isCreating ? "Generating..." : "Generate Key"}
                  </button>
                </div>
              </Section>
            )}

            <Section icon={Key} title="API Keys" action={<span className="text-xs font-semibold text-[hsl(var(--text-muted))]">{keys.length} issued</span>}>
              {isLoading ? (
                <div className="py-10 text-center text-sm text-[hsl(var(--text-muted))]">Loading keys...</div>
              ) : keys.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[hsl(var(--border-default))] py-12 text-center">
                  <Key className="mx-auto mb-3 h-9 w-9 text-[hsl(var(--text-muted))]" />
                  <p className="text-sm font-semibold text-[hsl(var(--text-primary))]">No API keys yet</p>
                  <p className="mt-1 text-xs text-[hsl(var(--text-muted))]">Generate your first key to start using the API.</p>
                </div>
              ) : (
                <div className="divide-y divide-[hsl(var(--border-subtle))]">
                  {keys.map((key) => {
                    const scope = SCOPE_CONFIG[key.scope];
                    return (
                      <div key={key.id} className={cn("flex items-center gap-4 py-4", !key.is_active && "opacity-50")}>
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--brand-glow))] text-[hsl(var(--brand))]">
                          <Key className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-[hsl(var(--text-primary))]">{key.name}</p>
                            <span className={cn("rounded-md border px-2 py-0.5 text-xs font-semibold", scope.className)}>{scope.label}</span>
                          </div>
                          <code className="mt-1 block truncate text-xs font-mono text-[hsl(var(--text-muted))]">{key.key_prefix}••••••••••••••••</code>
                        </div>
                        <div className="hidden min-w-[120px] text-right md:block">
                          <p className="text-xs font-medium text-[hsl(var(--text-secondary))]">{key.usage_count} requests</p>
                          <p className="text-[11px] text-[hsl(var(--text-muted))]">Created {formatDate(key.created_at)}</p>
                        </div>
                        {key.is_active && (
                          <button
                            onClick={() => handleRevoke(key.id)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-[hsl(var(--text-muted))] transition-colors hover:bg-[hsla(var(--accent-rose),0.1)] hover:text-[hsl(var(--accent-rose))]"
                            title="Revoke key"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </Section>
          </div>

          <aside className="space-y-6">
            <Section icon={Code2} title="API Reference" action={<span className="text-xs font-semibold text-[hsl(var(--brand))]">REST</span>}>
              <div className="space-y-2">
                {endpoints.map(({ method, path, scope, desc }) => (
                  <div key={`${method}-${path}`} className="grid grid-cols-[64px_1fr_auto] items-center gap-3 rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-base))] px-3 py-2.5">
                    <span className={cn("rounded-md px-2 py-1 text-center text-[11px] font-bold", methodColor(method))}>{method}</span>
                    <div className="min-w-0">
                      <code className="block truncate text-xs font-mono text-[hsl(var(--text-primary))]">{path}</code>
                      <p className="text-[11px] text-[hsl(var(--text-muted))]">{desc}</p>
                    </div>
                    <span className="hidden rounded-md bg-[hsl(var(--bg-surface))] px-2 py-1 text-[11px] font-medium text-[hsl(var(--text-muted))] sm:block">{scope}</span>
                  </div>
                ))}
              </div>
            </Section>

            <Section icon={Terminal} title="API Playground" action={playgroundResult ? <CopyButton text={playgroundResult} label="Copy response" /> : null}>
              <div className="space-y-4">
                <div className="rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-base))] p-3">
                  <p className="mb-2 text-[11px] font-semibold uppercase text-[hsl(var(--text-muted))]">Request</p>
                  <div className="flex items-center gap-2">
                    <span className={cn("rounded-md px-2 py-1 text-center text-[11px] font-bold", methodColor("GET"))}>GET</span>
                    <code className="min-w-0 truncate text-sm font-semibold text-[hsl(var(--text-primary))]">/api/v1/leads</code>
                  </div>
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-semibold uppercase text-[hsl(var(--text-muted))]">Bearer token</span>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative min-w-0 flex-1">
                      <Key className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--text-muted))]" />
                      <input
                        value={playgroundKey}
                        onChange={(e) => setPlaygroundKey(e.target.value)}
                        placeholder="crm_live_..."
                        className="input-control pl-9 font-mono text-xs"
                      />
                    </div>
                    <button
                      onClick={handlePlayground}
                      disabled={playgroundLoading || !playgroundKey.trim()}
                      className="flex items-center justify-center gap-2 rounded-lg bg-[hsl(var(--brand))] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[hsl(var(--brand-dim))] disabled:opacity-60"
                    >
                      {playgroundLoading ? <Zap className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      Send
                    </button>
                  </div>
                </label>

                <div className="overflow-hidden rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-base))]">
                  <div className="flex items-center justify-between border-b border-[hsl(var(--border-subtle))] px-3 py-2.5">
                    <span className="text-xs font-semibold text-[hsl(var(--text-secondary))]">Response</span>
                    {!playgroundResult && <AlertCircle className="h-4 w-4 text-[hsl(var(--text-muted))]" />}
                  </div>
                  {playgroundResult ? (
                    <pre className="max-h-[420px] overflow-auto p-4 text-xs leading-5 text-[hsl(var(--accent-emerald))]">
                      {playgroundResult}
                    </pre>
                  ) : (
                    <div className="flex min-h-[150px] flex-col items-center justify-center px-6 py-8 text-center">
                      <Terminal className="mb-3 h-8 w-8 text-[hsl(var(--text-muted))]" />
                      <p className="text-sm font-semibold text-[hsl(var(--text-primary))]">No response yet</p>
                      <p className="mt-1 max-w-[260px] text-xs leading-5 text-[hsl(var(--text-muted))]">
                        Paste an active API key and send the request to inspect the JSON payload.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </Section>
          </aside>
        </div>
      </section>
    </div>
  );
}

function Section({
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

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase text-[hsl(var(--text-muted))]">{label}</span>
      {children}
    </label>
  );
}

function methodColor(method: string) {
  if (method === "GET") return "bg-[hsla(var(--accent-cyan),0.12)] text-[hsl(var(--accent-cyan))]";
  if (method === "POST") return "bg-[hsla(var(--accent-emerald),0.12)] text-[hsl(var(--accent-emerald))]";
  if (method === "PATCH") return "bg-[hsla(var(--accent-amber),0.12)] text-[hsl(var(--accent-amber))]";
  return "bg-[hsla(var(--accent-rose),0.12)] text-[hsl(var(--accent-rose))]";
}
