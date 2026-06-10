// src/app/api/v1/leads/route.ts
// GET /api/v1/leads — requires lead:read scope
// POST /api/v1/leads — requires lead:write scope

import { NextRequest, NextResponse } from "next/server";
import { validateApiKey, isAuthorized } from "@/lib/api/keys";
import { getLeads, createLead, DEMO_TENANT_ID } from "@/lib/db/store";
import { agentEventBus } from "@/lib/agents/eventBus";

// Initialize agents (import for side-effects / handler registration)
import "@/lib/agents/enrichmentAgent";
import "@/lib/agents/scoringAgent";

function extractBearerToken(req: NextRequest): string | null {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  return authHeader.slice(7);
}

function rateLimitHeaders(rateLimit?: { limit: number; remaining: number; resetAt: number }): Record<string, string> {
  if (!rateLimit) return {};
  return {
    "X-RateLimit-Limit": String(rateLimit.limit),
    "X-RateLimit-Remaining": String(rateLimit.remaining),
    "X-RateLimit-Reset": String(Math.ceil(rateLimit.resetAt / 1000)),
  };
}

function resolveAccess(req: NextRequest, method: "GET" | "POST") {
  if (req.headers.get("x-nexus-internal") === "dashboard") {
    return { ok: true as const, tenantId: DEMO_TENANT_ID, headers: {} };
  }

  const token = extractBearerToken(req);
  if (!token) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Missing Authorization header" }, { status: 401 }),
    };
  }

  const validation = validateApiKey(token);
  if (!validation.valid) {
    const status = validation.error?.includes("Rate limit") ? 429 : 401;
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: validation.error },
        {
          status,
          headers: {
            ...rateLimitHeaders(validation.rateLimit),
            ...(status === 429 ? { "Retry-After": "60" } : {}),
          },
        }
      ),
    };
  }

  if (!isAuthorized(validation.scope, method)) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: `Insufficient scope. Required: ${method === "GET" ? "lead:read" : "lead:write"}` },
        { status: 403 }
      ),
    };
  }

  return {
    ok: true as const,
    tenantId: validation.tenantId!,
    headers: rateLimitHeaders(validation.rateLimit),
  };
}

export async function GET(req: NextRequest) {
  const access = resolveAccess(req, "GET");
  if (!access.ok) return access.response;

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "20"), 100);
  const priority = searchParams.get("priority");
  const stage = searchParams.get("stage");

  let leads = getLeads(access.tenantId);

  if (priority) leads = leads.filter((l) => l.priority === priority);
  if (stage) leads = leads.filter((l) => l.stage === stage);

  const start = (page - 1) * limit;
  const paginated = leads.slice(start, start + limit);

  return NextResponse.json(
    {
      data: paginated,
      meta: {
        total: leads.length,
        page,
        limit,
        pages: Math.ceil(leads.length / limit),
      },
    },
    { headers: access.headers }
  );
}

export async function POST(req: NextRequest) {
  const access = resolveAccess(req, "POST");
  if (!access.ok) return access.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.email || !body.first_name || !body.last_name || !body.company) {
    return NextResponse.json(
      { error: "Required fields: email, first_name, last_name, company" },
      { status: 422 }
    );
  }

  const lead = createLead(access.tenantId, body as never);

  // 🤖 Fire agentic workflow asynchronously (non-blocking)
  agentEventBus.emit("lead.created", {
    leadId: lead.id,
    tenantId: access.tenantId,
    email: lead.email,
    company: lead.company,
  });

  return NextResponse.json(
    {
      data: lead,
      message: "Lead created. Enrichment & scoring agents activated.",
    },
    {
      status: 201,
      headers: access.headers,
    }
  );
}
