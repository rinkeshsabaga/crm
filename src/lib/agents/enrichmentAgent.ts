// src/lib/agents/enrichmentAgent.ts
// Enrichment Agent — extracts domain from email, populates company/social data
// SWAP: Replace mock lookup with Hunter.io / Clearbit / Apollo API calls

import { updateLead, getLead, addAgentEvent, addInteraction } from "@/lib/db/store";
import { agentEventBus } from "./eventBus";
import type { LeadCreatedPayload } from "./eventBus";

interface EnrichmentData {
  company_size?: string;
  industry?: string;
  linkedin_url?: string;
  twitter_handle?: string;
  website?: string;
}

// Mock enrichment data by domain pattern
// SWAP: Replace with real API call:
//   const res = await fetch(`https://api.hunter.io/v2/domain-search?domain=${domain}&api_key=${process.env.HUNTER_API_KEY}`)
const MOCK_ENRICHMENT_DB: Record<string, EnrichmentData> = {
  default: {
    company_size: "51-200",
    industry: "Technology",
  },
  techcorp: {
    company_size: "501-1000",
    industry: "Software & Technology",
    linkedin_url: "https://linkedin.com/company/techcorp",
    twitter_handle: "@techcorp",
    website: "https://techcorp.io",
  },
  finwave: {
    company_size: "51-200",
    industry: "Financial Services",
    linkedin_url: "https://linkedin.com/company/finwave",
  },
  shopstream: {
    company_size: "11-50",
    industry: "E-Commerce",
    website: "https://shopstream.co",
  },
  healthnexus: {
    company_size: "201-500",
    industry: "Healthcare Technology",
  },
  mediapulse: {
    company_size: "201-500",
    industry: "Media & Entertainment",
    twitter_handle: "@mediapulse",
  },
};

function extractDomain(email: string): string {
  const parts = email.split("@");
  if (parts.length !== 2) return "";
  return parts[1].split(".")[0].toLowerCase();
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runEnrichment(payload: LeadCreatedPayload): Promise<void> {
  const { leadId, tenantId, email, company } = payload;

  // Mark as running
  updateLead(tenantId, leadId, { enrichment_status: "running" });

  addAgentEvent({
    tenant_id: tenantId,
    lead_id: leadId,
    lead_name: company,
    type: "enrichment_started",
    title: "Enrichment Started",
    description: `Fetching company data for ${company} — scanning public sources.`,
    created_at: new Date().toISOString(),
  });

  // Simulate API latency (2–4 seconds)
  await sleep(2000 + Math.random() * 2000);

  const domain = extractDomain(email);
  const enrichmentData =
    MOCK_ENRICHMENT_DB[domain] ??
    MOCK_ENRICHMENT_DB["default"];

  // Build a realistic LinkedIn URL if not found
  if (!enrichmentData.linkedin_url) {
    const slug = company.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    enrichmentData.linkedin_url = `https://linkedin.com/company/${slug}`;
  }

  // Persist enriched data
  updateLead(tenantId, leadId, {
    ...enrichmentData,
    enrichment_status: "complete",
  });

  // Log to interaction history
  const fields = Object.entries(enrichmentData)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join(" | ");

  addInteraction({
    tenant_id: tenantId,
    lead_id: leadId,
    type: "enrichment",
    content: `AI enrichment complete — ${fields}`,
    created_at: new Date().toISOString(),
    created_by: "system",
  });

  addAgentEvent({
    tenant_id: tenantId,
    lead_id: leadId,
    lead_name: company,
    type: "enrichment_complete",
    title: "Enrichment Complete",
    description: `${company} — ${enrichmentData.industry ?? "Unknown"} · ${enrichmentData.company_size ?? "?"} employees · LinkedIn populated.`,
    metadata: enrichmentData as Record<string, unknown>,
    created_at: new Date().toISOString(),
  });

  // Trigger scoring after enrichment
  agentEventBus.emit("score.requested", { leadId, tenantId });
}

// Register handler
agentEventBus.on<LeadCreatedPayload>("lead.created", runEnrichment);
