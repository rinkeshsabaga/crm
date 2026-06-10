// src/lib/db/store.ts
// In-memory data store with seeded demo data
// SWAP: Replace all functions with DB queries (Drizzle/Prisma + PostgreSQL)

import { v4 as uuidv4 } from "uuid";
import type {
  Tenant,
  User,
  Lead,
  Opportunity,
  ApiKey,
  AgentEvent,
  InteractionHistory,
  DealStage,
  Priority,
} from "./schema";

/* ─── Seed Data ─────────────────────────────────────────────────────────── */

export const DEMO_TENANT_ID = "tenant-demo-001";

const tenants: Tenant[] = [
  {
    id: DEMO_TENANT_ID,
    name: "Acme Corp",
    slug: "acme",
    plan: "growth",
    created_at: "2024-01-15T00:00:00Z",
  },
];

const users: User[] = [
  {
    id: "user-001",
    tenant_id: DEMO_TENANT_ID,
    email: "admin@acme.com",
    name: "Alex Chen",
    role: "admin",
    created_at: "2024-01-15T00:00:00Z",
  },
  {
    id: "user-002",
    tenant_id: DEMO_TENANT_ID,
    email: "sarah@acme.com",
    name: "Sarah Park",
    role: "member",
    created_at: "2024-02-01T00:00:00Z",
  },
];

const leads: Lead[] = [
  {
    id: "lead-001",
    tenant_id: DEMO_TENANT_ID,
    first_name: "James",
    last_name: "Morrison",
    email: "james.morrison@techcorp.io",
    phone: "+1 415-555-0123",
    company: "TechCorp Solutions",
    job_title: "VP of Engineering",
    company_size: "501-1000",
    industry: "Software & Technology",
    linkedin_url: "https://linkedin.com/in/jmorrison",
    twitter_handle: "@jmorrison_tech",
    website: "https://techcorp.io",
    win_probability: 87,
    priority: "hot",
    stage: "negotiation",
    deal_value: 84000,
    source: "Inbound",
    tags: ["enterprise", "saas"],
    notes: "Extremely interested in the AI automation tier. Meeting scheduled.",
    enrichment_status: "complete",
    created_at: "2024-11-01T09:00:00Z",
    updated_at: "2024-12-01T14:00:00Z",
  },
  {
    id: "lead-002",
    tenant_id: DEMO_TENANT_ID,
    first_name: "Priya",
    last_name: "Sharma",
    email: "priya.sharma@finwave.com",
    phone: "+1 212-555-0145",
    company: "FinWave Capital",
    job_title: "CTO",
    company_size: "51-200",
    industry: "Financial Services",
    linkedin_url: "https://linkedin.com/in/priyasharma",
    win_probability: 72,
    priority: "hot",
    stage: "proposal",
    deal_value: 62000,
    source: "LinkedIn",
    tags: ["fintech", "compliance"],
    enrichment_status: "complete",
    created_at: "2024-11-10T11:00:00Z",
    updated_at: "2024-11-28T16:00:00Z",
  },
  {
    id: "lead-003",
    tenant_id: DEMO_TENANT_ID,
    first_name: "Carlos",
    last_name: "Mendez",
    email: "carlos@shopstream.co",
    company: "ShopStream",
    job_title: "CEO",
    company_size: "11-50",
    industry: "E-Commerce",
    win_probability: 45,
    priority: "warm",
    stage: "qualified",
    deal_value: 28000,
    source: "Referral",
    tags: ["ecommerce", "smb"],
    enrichment_status: "complete",
    created_at: "2024-11-15T08:00:00Z",
    updated_at: "2024-11-25T10:00:00Z",
  },
  {
    id: "lead-004",
    tenant_id: DEMO_TENANT_ID,
    first_name: "Emily",
    last_name: "Wang",
    email: "emily.wang@mediapulse.net",
    company: "MediaPulse",
    job_title: "Head of Marketing",
    company_size: "201-500",
    industry: "Media & Entertainment",
    win_probability: 31,
    priority: "warm",
    stage: "prospect",
    deal_value: 19500,
    source: "Cold Outreach",
    tags: ["media", "content"],
    enrichment_status: "running",
    created_at: "2024-11-20T13:00:00Z",
    updated_at: "2024-11-30T09:00:00Z",
  },
  {
    id: "lead-005",
    tenant_id: DEMO_TENANT_ID,
    first_name: "Nathan",
    last_name: "Briggs",
    email: "n.briggs@cloudlayers.io",
    company: "CloudLayers",
    job_title: "Procurement Manager",
    company_size: "1001-5000",
    industry: "Cloud Infrastructure",
    win_probability: 18,
    priority: "cold",
    stage: "prospect",
    deal_value: 12000,
    source: "Conference",
    tags: ["infrastructure", "enterprise"],
    enrichment_status: "pending",
    created_at: "2024-11-25T15:00:00Z",
    updated_at: "2024-11-25T15:00:00Z",
  },
  {
    id: "lead-006",
    tenant_id: DEMO_TENANT_ID,
    first_name: "Amira",
    last_name: "Hassan",
    email: "amira@healthnexus.org",
    company: "HealthNexus",
    job_title: "Director of Operations",
    company_size: "201-500",
    industry: "Healthcare Technology",
    win_probability: 61,
    priority: "warm",
    stage: "qualified",
    deal_value: 45000,
    source: "Partner",
    tags: ["healthtech", "hipaa"],
    enrichment_status: "complete",
    created_at: "2024-11-08T10:00:00Z",
    updated_at: "2024-11-29T11:00:00Z",
  },
  {
    id: "lead-007",
    tenant_id: DEMO_TENANT_ID,
    first_name: "David",
    last_name: "Kim",
    email: "dkim@retailai.com",
    company: "RetailAI",
    job_title: "Chief Revenue Officer",
    company_size: "51-200",
    industry: "Retail Technology",
    win_probability: 93,
    priority: "hot",
    stage: "closed_won",
    deal_value: 96000,
    source: "Inbound",
    tags: ["retail", "ai"],
    enrichment_status: "complete",
    created_at: "2024-10-01T09:00:00Z",
    updated_at: "2024-11-15T17:00:00Z",
  },
  {
    id: "lead-008",
    tenant_id: DEMO_TENANT_ID,
    first_name: "Sofia",
    last_name: "Rossi",
    email: "sofia.rossi@logisticspro.eu",
    company: "LogisticsPro",
    job_title: "IT Director",
    company_size: "1001-5000",
    industry: "Logistics & Supply Chain",
    win_probability: 8,
    priority: "cold",
    stage: "closed_lost",
    deal_value: 35000,
    source: "Cold Outreach",
    tags: ["logistics", "enterprise"],
    enrichment_status: "complete",
    created_at: "2024-10-15T12:00:00Z",
    updated_at: "2024-11-10T16:00:00Z",
  },
];

const opportunities: Opportunity[] = [
  {
    id: "opp-001",
    tenant_id: DEMO_TENANT_ID,
    lead_id: "lead-001",
    title: "TechCorp AI Automation Suite",
    stage: "negotiation",
    value: 84000,
    close_date: "2024-12-31",
    probability: 87,
    owner_id: "user-001",
    created_at: "2024-11-01T09:00:00Z",
    updated_at: "2024-12-01T14:00:00Z",
  },
  {
    id: "opp-002",
    tenant_id: DEMO_TENANT_ID,
    lead_id: "lead-002",
    title: "FinWave Compliance CRM",
    stage: "proposal",
    value: 62000,
    close_date: "2024-12-15",
    probability: 72,
    owner_id: "user-002",
    created_at: "2024-11-10T11:00:00Z",
    updated_at: "2024-11-28T16:00:00Z",
  },
  {
    id: "opp-003",
    tenant_id: DEMO_TENANT_ID,
    lead_id: "lead-003",
    title: "ShopStream SMB Package",
    stage: "qualified",
    value: 28000,
    close_date: "2025-01-15",
    probability: 45,
    owner_id: "user-001",
    created_at: "2024-11-15T08:00:00Z",
    updated_at: "2024-11-25T10:00:00Z",
  },
  {
    id: "opp-004",
    tenant_id: DEMO_TENANT_ID,
    lead_id: "lead-006",
    title: "HealthNexus HIPAA Suite",
    stage: "qualified",
    value: 45000,
    close_date: "2025-02-01",
    probability: 61,
    owner_id: "user-002",
    created_at: "2024-11-08T10:00:00Z",
    updated_at: "2024-11-29T11:00:00Z",
  },
];

const apiKeys: ApiKey[] = [];

const agentEvents: AgentEvent[] = [
  {
    id: "evt-001",
    tenant_id: DEMO_TENANT_ID,
    lead_id: "lead-001",
    lead_name: "James Morrison",
    type: "enrichment_complete",
    title: "Enrichment Complete",
    description: "James Morrison @ TechCorp — company size, LinkedIn, and industry populated.",
    created_at: new Date(Date.now() - 2 * 60000).toISOString(),
  },
  {
    id: "evt-002",
    tenant_id: DEMO_TENANT_ID,
    lead_id: "lead-002",
    lead_name: "Priya Sharma",
    type: "score_updated",
    title: "Score Updated",
    description: "Priya Sharma win probability raised to 72% based on similar FinTech deals.",
    created_at: new Date(Date.now() - 5 * 60000).toISOString(),
  },
  {
    id: "evt-003",
    tenant_id: DEMO_TENANT_ID,
    lead_id: "lead-004",
    lead_name: "Emily Wang",
    type: "enrichment_started",
    title: "Enrichment Running",
    description: "Enriching MediaPulse contact — fetching company data from public sources.",
    created_at: new Date(Date.now() - 8 * 60000).toISOString(),
  },
  {
    id: "evt-004",
    tenant_id: DEMO_TENANT_ID,
    lead_id: "lead-003",
    lead_name: "Carlos Mendez",
    type: "outreach_queued",
    title: "Outreach Queued",
    description: "Follow-up email draft queued for Carlos Mendez (ShopStream).",
    created_at: new Date(Date.now() - 15 * 60000).toISOString(),
  },
];

const interactionHistory: InteractionHistory[] = [
  {
    id: "int-001",
    tenant_id: DEMO_TENANT_ID,
    lead_id: "lead-001",
    type: "meeting",
    content: "Intro demo call — 45 min. Strong interest in AI workflow automation.",
    created_at: "2024-11-05T14:00:00Z",
    created_by: "user-001",
  },
  {
    id: "int-002",
    tenant_id: DEMO_TENANT_ID,
    lead_id: "lead-001",
    type: "email",
    content: "Sent detailed pricing proposal with custom tier options.",
    created_at: "2024-11-12T09:30:00Z",
    created_by: "user-001",
  },
  {
    id: "int-003",
    tenant_id: DEMO_TENANT_ID,
    lead_id: "lead-001",
    type: "enrichment",
    content: "AI enrichment complete — LinkedIn: /in/jmorrison | Company: 501-1000 employees.",
    created_at: "2024-11-01T09:05:00Z",
    created_by: "system",
  },
  {
    id: "int-004",
    tenant_id: DEMO_TENANT_ID,
    lead_id: "lead-001",
    type: "score_update",
    content: "Win probability updated to 87% (up from 71%) — strong alignment with enterprise deals.",
    created_at: "2024-11-15T10:00:00Z",
    created_by: "system",
  },
];

/* ─── Rate Limit Store ───────────────────────────────────────────────────── */
// SWAP: Replace with Redis token-bucket implementation
export const rateLimitStore: Map<string, { count: number; resetAt: number }> = new Map();

/* ─── CRUD Functions ─────────────────────────────────────────────────────── */

export function getTenant(tenantId: string): Tenant | undefined {
  return tenants.find((t) => t.id === tenantId);
}

export function getUser(tenantId: string): User {
  return users.find((u) => u.tenant_id === tenantId && u.role === "admin") ?? users[0];
}

export function getLeads(tenantId: string): Lead[] {
  return leads
    .filter((l) => l.tenant_id === tenantId)
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
}

export function getLead(tenantId: string, leadId: string): Lead | undefined {
  return leads.find((l) => l.tenant_id === tenantId && l.id === leadId);
}

export function createLead(tenantId: string, data: Partial<Lead>): Lead {
  const now = new Date().toISOString();
  const lead: Lead = {
    id: `lead-${uuidv4().slice(0, 8)}`,
    tenant_id: tenantId,
    first_name: data.first_name ?? "",
    last_name: data.last_name ?? "",
    email: data.email ?? "",
    company: data.company ?? "",
    win_probability: 0,
    priority: "cold",
    stage: "prospect",
    tags: [],
    enrichment_status: "pending",
    created_at: now,
    updated_at: now,
    ...data,
  };
  leads.push(lead);
  return lead;
}

export function updateLead(tenantId: string, leadId: string, data: Partial<Lead>): Lead | null {
  const idx = leads.findIndex((l) => l.tenant_id === tenantId && l.id === leadId);
  if (idx === -1) return null;
  leads[idx] = { ...leads[idx], ...data, updated_at: new Date().toISOString() };
  return leads[idx];
}

export function deleteLead(tenantId: string, leadId: string): boolean {
  const idx = leads.findIndex((l) => l.tenant_id === tenantId && l.id === leadId);
  if (idx === -1) return false;
  leads.splice(idx, 1);
  return true;
}

export function getOpportunities(tenantId: string): Opportunity[] {
  return opportunities.filter((o) => o.tenant_id === tenantId);
}

export function updateOpportunityStage(
  tenantId: string,
  oppId: string,
  stage: DealStage
): Opportunity | null {
  const idx = opportunities.findIndex((o) => o.tenant_id === tenantId && o.id === oppId);
  if (idx === -1) return null;
  opportunities[idx] = { ...opportunities[idx], stage, updated_at: new Date().toISOString() };
  return opportunities[idx];
}

export function getApiKeys(tenantId: string): ApiKey[] {
  return apiKeys.filter((k) => k.tenant_id === tenantId);
}

export function addApiKey(key: ApiKey): void {
  apiKeys.push(key);
}

export function revokeApiKey(tenantId: string, keyId: string): boolean {
  const idx = apiKeys.findIndex((k) => k.tenant_id === tenantId && k.id === keyId);
  if (idx === -1) return false;
  apiKeys[idx].is_active = false;
  return true;
}

export function findApiKeyByPrefix(prefix: string): ApiKey | undefined {
  return apiKeys.find((k) => k.is_active && k.key_prefix === prefix);
}

export function getAgentEvents(tenantId: string): AgentEvent[] {
  return agentEvents
    .filter((e) => e.tenant_id === tenantId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 50);
}

export function addAgentEvent(event: Omit<AgentEvent, "id">): AgentEvent {
  const newEvent: AgentEvent = { ...event, id: `evt-${uuidv4().slice(0, 8)}` };
  agentEvents.unshift(newEvent);
  return newEvent;
}

export function getInteractionHistory(tenantId: string, leadId: string): InteractionHistory[] {
  return interactionHistory
    .filter((i) => i.tenant_id === tenantId && i.lead_id === leadId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export function addInteraction(interaction: Omit<InteractionHistory, "id">): InteractionHistory {
  const newItem: InteractionHistory = {
    ...interaction,
    id: `int-${uuidv4().slice(0, 8)}`,
  };
  interactionHistory.unshift(newItem);
  return newItem;
}

/* ─── Dashboard KPIs ────────────────────────────────────────────────────── */

export function getDashboardKPIs(tenantId: string) {
  const tenantLeads = getLeads(tenantId);
  const hotLeads = tenantLeads.filter((l) => l.priority === "hot").length;
  const pipelineValue = tenantLeads
    .filter((l) => !["closed_won", "closed_lost"].includes(l.stage))
    .reduce((sum, l) => sum + (l.deal_value ?? 0), 0);
  const wonDeals = tenantLeads.filter((l) => l.stage === "closed_won");
  const closedDeals = tenantLeads.filter((l) =>
    ["closed_won", "closed_lost"].includes(l.stage)
  );
  const winRate =
    closedDeals.length > 0
      ? Math.round((wonDeals.length / closedDeals.length) * 100)
      : 0;

  return {
    totalLeads: tenantLeads.length,
    hotLeads,
    pipelineValue,
    winRate,
    wonRevenue: wonDeals.reduce((s, l) => s + (l.deal_value ?? 0), 0),
  };
}
