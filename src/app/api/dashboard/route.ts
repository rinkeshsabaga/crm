// src/app/api/dashboard/route.ts
import { NextResponse } from "next/server";
import { getDashboardKPIs, getAgentEvents, getLeads, DEMO_TENANT_ID } from "@/lib/db/store";

export async function GET() {
  const tenantId = DEMO_TENANT_ID;
  const kpis = getDashboardKPIs(tenantId);
  const recentEvents = getAgentEvents(tenantId).slice(0, 10);
  const recentLeads = getLeads(tenantId).slice(0, 5);

  return NextResponse.json({ kpis, recentEvents, recentLeads });
}
