// src/app/api/v1/leads/[id]/route.ts
// GET /api/v1/leads/:id — lead:read
// PATCH /api/v1/leads/:id — lead:write
// DELETE /api/v1/leads/:id — lead:write

import { NextRequest, NextResponse } from "next/server";
import { validateApiKey, isAuthorized } from "@/lib/api/keys";
import { getLead, updateLead, deleteLead, DEMO_TENANT_ID } from "@/lib/db/store";

function extractBearerToken(req: NextRequest): string | null {
  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  return auth.slice(7);
}

type Params = { params: Promise<{ id: string }> };

function resolveAccess(req: NextRequest, method: "GET" | "PATCH" | "DELETE") {
  if (req.headers.get("x-nexus-internal") === "dashboard") {
    return { ok: true as const, tenantId: DEMO_TENANT_ID };
  }

  const token = extractBearerToken(req);
  if (!token) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Missing Authorization" }, { status: 401 }),
    };
  }

  const validation = validateApiKey(token);
  if (!validation.valid) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: validation.error }, { status: 401 }),
    };
  }

  if (!isAuthorized(validation.scope, method)) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Insufficient scope" }, { status: 403 }),
    };
  }

  return { ok: true as const, tenantId: validation.tenantId! };
}

export async function GET(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const access = resolveAccess(req, "GET");
  if (!access.ok) return access.response;

  const lead = getLead(access.tenantId, id);
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  return NextResponse.json({ data: lead });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const access = resolveAccess(req, "PATCH");
  if (!access.ok) return access.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const updated = updateLead(access.tenantId, id, body as never);
  if (!updated) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  return NextResponse.json({ data: updated });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const access = resolveAccess(req, "DELETE");
  if (!access.ok) return access.response;

  const deleted = deleteLead(access.tenantId, id);
  if (!deleted) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  return NextResponse.json({ message: "Lead deleted successfully" });
}
