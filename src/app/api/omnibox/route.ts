// src/app/api/omnibox/route.ts
// NLP Intent Router for the Conversational Omnibox
// SWAP: Replace regex parser with Gemini function calling / OpenAI structured outputs

import { NextRequest, NextResponse } from "next/server";
import { getLeads, getOpportunities, DEMO_TENANT_ID } from "@/lib/db/store";

export async function POST(req: NextRequest) {
  const { query } = await req.json();
  if (!query || typeof query !== "string") {
    return NextResponse.json({ error: "Query required" }, { status: 400 });
  }

  const q = query.toLowerCase().trim();
  const tenantId = DEMO_TENANT_ID;

  // ─── Intent Detection ────────────────────────────────────────────────── //
  // SWAP: const intent = await gemini.generateContent({ ... functionDeclarations })

  // Intent: Find high-value / hot leads
  if (/hot|high.value|high value|top|best|priorit/i.test(q)) {
    const leads = getLeads(tenantId).filter((l) => l.priority === "hot").slice(0, 5);
    return NextResponse.json({
      intent: "search_leads",
      label: "Hot Leads",
      results: leads.map((l) => ({
        id: l.id,
        type: "lead",
        title: `${l.first_name} ${l.last_name}`,
        subtitle: `${l.company} · ${l.win_probability}% win probability`,
        badge: "HOT",
        href: `/leads/${l.id}`,
      })),
    });
  }

  // Intent: Find leads by company or name
  if (/find|search|look.*up|show.*lead/i.test(q)) {
    const searchTerm = q.replace(/find|search|look\s*up|show\s*(me\s*)?leads?\s*(for)?/gi, "").trim();
    const leads = getLeads(tenantId)
      .filter(
        (l) =>
          `${l.first_name} ${l.last_name} ${l.company} ${l.email}`.toLowerCase().includes(searchTerm)
      )
      .slice(0, 5);
    return NextResponse.json({
      intent: "search_leads",
      label: `Results for "${searchTerm}"`,
      results: leads.map((l) => ({
        id: l.id,
        type: "lead",
        title: `${l.first_name} ${l.last_name}`,
        subtitle: `${l.company} · ${l.stage}`,
        badge: l.priority.toUpperCase(),
        href: `/leads/${l.id}`,
      })),
    });
  }

  // Intent: Pipeline / deals
  if (/pipeline|deal|opportunit|kanban/i.test(q)) {
    const opps = getOpportunities(tenantId).slice(0, 5);
    return NextResponse.json({
      intent: "view_pipeline",
      label: "Pipeline Opportunities",
      results: [
        {
          id: "pipeline",
          type: "action",
          title: "Open Pipeline Board",
          subtitle: `${opps.length} active opportunities`,
          href: "/pipeline",
        },
        ...opps.map((o) => ({
          id: o.id,
          type: "opportunity",
          title: o.title,
          subtitle: `$${o.value.toLocaleString()} · ${o.stage}`,
          href: `/pipeline`,
        })),
      ],
    });
  }

  // Intent: Create lead
  if (/create|add|new.*lead/i.test(q)) {
    return NextResponse.json({
      intent: "create_lead",
      label: "Create Lead",
      results: [
        {
          id: "create-lead",
          type: "action",
          title: "Create New Lead",
          subtitle: "Open lead creation form",
          href: "/leads/new",
        },
      ],
    });
  }

  // Intent: Developer / API
  if (/api|key|developer|token/i.test(q)) {
    return NextResponse.json({
      intent: "developer_settings",
      label: "Developer Settings",
      results: [
        {
          id: "developer",
          type: "action",
          title: "Developer Settings",
          subtitle: "Manage API keys and scopes",
          href: "/developer",
        },
      ],
    });
  }

  // Intent: Draft follow-up email
  if (/draft|email|follow.up|outreach/i.test(q)) {
    const leads = getLeads(tenantId).filter((l) => l.priority === "hot").slice(0, 3);
    return NextResponse.json({
      intent: "draft_outreach",
      label: "Draft Follow-up",
      results: leads.map((l) => ({
        id: l.id,
        type: "action",
        title: `Draft email to ${l.first_name} ${l.last_name}`,
        subtitle: `${l.company} — ${l.win_probability}% win probability`,
        href: `/leads/${l.id}`,
      })),
    });
  }

  // Fallback: fuzzy lead search
  const leads = getLeads(tenantId)
    .filter((l) =>
      `${l.first_name} ${l.last_name} ${l.company} ${l.industry ?? ""}`
        .toLowerCase()
        .includes(q)
    )
    .slice(0, 5);

  return NextResponse.json({
    intent: "fuzzy_search",
    label: leads.length > 0 ? "Leads Found" : "No results",
    results: leads.map((l) => ({
      id: l.id,
      type: "lead",
      title: `${l.first_name} ${l.last_name}`,
      subtitle: `${l.company} · ${l.industry ?? "Unknown"}`,
      badge: l.priority.toUpperCase(),
      href: `/leads/${l.id}`,
    })),
  });
}
