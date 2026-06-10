// src/lib/db/schema.ts
// Multi-tenant schema — ready for PostgreSQL + Row-Level Security
// SWAP: Replace in-memory types with Drizzle ORM / Prisma models

export type Priority = "hot" | "warm" | "cold";
export type DealStage =
  | "prospect"
  | "qualified"
  | "proposal"
  | "negotiation"
  | "closed_won"
  | "closed_lost";
export type ApiScope = "lead:read" | "lead:write" | "lead:read/write";
export type AgentEventType =
  | "enrichment_started"
  | "enrichment_complete"
  | "score_updated"
  | "outreach_queued"
  | "lead_created"
  | "lead_updated";

/* ─── Core Entities ─────────────────────────────────────────────────────── */

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  plan: "starter" | "growth" | "enterprise";
  created_at: string;
}

export interface User {
  id: string;
  tenant_id: string;          // RLS: row filtered by tenant_id
  email: string;
  name: string;
  avatar?: string;
  role: "admin" | "member" | "viewer";
  created_at: string;
}

export interface Lead {
  id: string;
  tenant_id: string;          // RLS
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  company: string;
  job_title?: string;
  // Enrichment fields
  company_size?: string;
  industry?: string;
  linkedin_url?: string;
  twitter_handle?: string;
  website?: string;
  // Scoring
  win_probability: number;    // 0–100
  priority: Priority;
  // Status
  stage: DealStage;
  deal_value?: number;
  // Meta
  source?: string;
  tags: string[];
  notes?: string;
  enrichment_status: "pending" | "running" | "complete" | "failed";
  created_at: string;
  updated_at: string;
}

export interface Opportunity {
  id: string;
  tenant_id: string;          // RLS
  lead_id: string;
  title: string;
  stage: DealStage;
  value: number;
  close_date?: string;
  probability: number;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface InteractionHistory {
  id: string;
  tenant_id: string;          // RLS
  lead_id: string;
  type: "email" | "call" | "meeting" | "note" | "enrichment" | "score_update";
  content: string;
  metadata?: Record<string, unknown>;
  created_at: string;
  created_by: string;
}

export interface ApiKey {
  id: string;
  tenant_id: string;          // RLS
  name: string;
  key_hash: string;           // Store hash, never plaintext
  key_prefix: string;         // "crm_live_" + first 8 chars for display
  scope: ApiScope;
  is_active: boolean;
  usage_count: number;
  rate_limit: number;         // requests per minute
  expires_at?: string;
  last_used_at?: string;
  created_at: string;
}

export interface AgentEvent {
  id: string;
  tenant_id: string;
  lead_id?: string;
  lead_name?: string;
  type: AgentEventType;
  title: string;
  description: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

/* ─── SQL Schema Reference (PostgreSQL + RLS) ───────────────────────────
 *
 * -- Enable RLS on all tables
 * ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
 * ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;
 * ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
 * ALTER TABLE agent_events ENABLE ROW LEVEL SECURITY;
 *
 * -- RLS Policies (example for leads table)
 * CREATE POLICY tenant_isolation ON leads
 *   USING (tenant_id = current_setting('app.current_tenant_id')::uuid);
 *
 * -- Indexes
 * CREATE INDEX idx_leads_tenant_id ON leads(tenant_id);
 * CREATE INDEX idx_leads_priority ON leads(tenant_id, priority);
 * CREATE INDEX idx_leads_stage ON leads(tenant_id, stage);
 * CREATE INDEX idx_opportunities_tenant_stage ON opportunities(tenant_id, stage);
 *
 * -- pgvector for semantic scoring (future)
 * CREATE EXTENSION IF NOT EXISTS vector;
 * ALTER TABLE leads ADD COLUMN embedding vector(1536);
 * ─────────────────────────────────────────────────────────────────────── */
