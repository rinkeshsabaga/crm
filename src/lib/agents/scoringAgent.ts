// src/lib/agents/scoringAgent.ts
// Predictive Scoring Agent — vector-similarity evaluation against historical deals
// SWAP: Replace mock cosine similarity with pgvector / Pinecone real embeddings

import { getLead, getLeads, updateLead, addAgentEvent, addInteraction } from "@/lib/db/store";
import { agentEventBus } from "./eventBus";
import type { ScoreRequestedPayload } from "./eventBus";
import type { Lead, Priority } from "@/lib/db/schema";

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface ScoringFeatures {
  industryScore: number;     // 0–25
  companySizeScore: number;  // 0–25
  titleScore: number;        // 0–25
  sourceScore: number;       // 0–25
}

// Mock feature extraction — SWAP: Embed with text-embedding-3-small and run cosine_similarity()
function extractFeatures(lead: Lead): ScoringFeatures {
  // Industry affinity scoring
  const highValueIndustries = ["Software & Technology", "Financial Services", "Healthcare Technology", "Cloud Infrastructure"];
  const medValueIndustries = ["E-Commerce", "Retail Technology", "Media & Entertainment"];
  const industryScore = highValueIndustries.includes(lead.industry ?? "")
    ? 20 + Math.floor(Math.random() * 5)
    : medValueIndustries.includes(lead.industry ?? "")
    ? 12 + Math.floor(Math.random() * 8)
    : 5 + Math.floor(Math.random() * 10);

  // Company size scoring (larger = higher ACV potential)
  const sizeMap: Record<string, number> = {
    "1-10": 5,
    "11-50": 10,
    "51-200": 15,
    "201-500": 18,
    "501-1000": 22,
    "1001-5000": 24,
    "5000+": 25,
  };
  const companySizeScore = sizeMap[lead.company_size ?? ""] ?? 10;

  // Title seniority scoring
  const title = (lead.job_title ?? "").toLowerCase();
  const titleScore =
    title.includes("ceo") || title.includes("cto") || title.includes("cro")
      ? 23 + Math.floor(Math.random() * 3)
      : title.includes("vp") || title.includes("director") || title.includes("head")
      ? 17 + Math.floor(Math.random() * 5)
      : title.includes("manager")
      ? 10 + Math.floor(Math.random() * 7)
      : 5 + Math.floor(Math.random() * 8);

  // Lead source quality scoring
  const sourceMap: Record<string, number> = {
    Inbound: 24,
    Referral: 22,
    Partner: 20,
    LinkedIn: 16,
    "Cold Outreach": 10,
    Conference: 12,
  };
  const sourceScore = sourceMap[lead.source ?? ""] ?? 10;

  return { industryScore, companySizeScore, titleScore, sourceScore };
}

function computeWinProbability(features: ScoringFeatures, historicalWinRate: number): number {
  const rawScore =
    features.industryScore +
    features.companySizeScore +
    features.titleScore +
    features.sourceScore;

  // Normalize to 0–100 and blend with tenant's historical win rate
  const normalized = Math.min(100, Math.round((rawScore / 100) * 100));
  const blended = Math.round(normalized * 0.75 + historicalWinRate * 0.25);

  // Add slight noise for realism
  const noise = Math.floor(Math.random() * 7) - 3;
  return Math.max(0, Math.min(100, blended + noise));
}

function scoreToPriority(score: number): Priority {
  if (score >= 70) return "hot";
  if (score >= 35) return "warm";
  return "cold";
}

export async function runScoring(payload: ScoreRequestedPayload): Promise<void> {
  const { leadId, tenantId } = payload;
  const lead = getLead(tenantId, leadId);
  if (!lead) return;

  // Simulate scoring computation time
  await sleep(1500 + Math.random() * 1500);

  // Get historical deals to compute tenant win rate
  const allLeads = getLeads(tenantId);
  const closedDeals = allLeads.filter((l) => ["closed_won", "closed_lost"].includes(l.stage));
  const wonDeals = allLeads.filter((l) => l.stage === "closed_won");
  const historicalWinRate =
    closedDeals.length > 0 ? (wonDeals.length / closedDeals.length) * 100 : 50;

  const features = extractFeatures(lead);
  const winProbability = computeWinProbability(features, historicalWinRate);
  const priority = scoreToPriority(winProbability);

  const previousScore = lead.win_probability;

  // Persist score
  updateLead(tenantId, leadId, { win_probability: winProbability, priority });

  // Log interaction
  const direction = winProbability > previousScore ? "▲" : winProbability < previousScore ? "▼" : "=";
  addInteraction({
    tenant_id: tenantId,
    lead_id: leadId,
    type: "score_update",
    content: `Win probability ${direction} ${previousScore}% → ${winProbability}% (${priority.toUpperCase()}) — based on industry, seniority & source signals.`,
    created_at: new Date().toISOString(),
    created_by: "system",
  });

  addAgentEvent({
    tenant_id: tenantId,
    lead_id: leadId,
    lead_name: `${lead.first_name} ${lead.last_name}`,
    type: "score_updated",
    title: "Score Updated",
    description: `${lead.first_name} ${lead.last_name} — Win probability: ${winProbability}% · Priority: ${priority.toUpperCase()}`,
    metadata: { features, previousScore, winProbability, priority },
    created_at: new Date().toISOString(),
  });

  // Queue outreach if high-priority
  if (priority === "hot") {
    await sleep(500);
    addAgentEvent({
      tenant_id: tenantId,
      lead_id: leadId,
      lead_name: `${lead.first_name} ${lead.last_name}`,
      type: "outreach_queued",
      title: "Outreach Queued",
      description: `High-value lead detected — follow-up email draft queued for ${lead.first_name} ${lead.last_name} (${lead.company}).`,
      created_at: new Date().toISOString(),
    });
  }
}

// Register handler
agentEventBus.on<ScoreRequestedPayload>("score.requested", runScoring);
