import { getDashboardKPIs, getAgentEvents, getLeads, DEMO_TENANT_ID } from "@/lib/db/store";
import { DashboardClient } from "./DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const tenantId = DEMO_TENANT_ID;
  const kpis = getDashboardKPIs(tenantId);
  const recentLeads = getLeads(tenantId).slice(0, 5);
  const initialEvents = getAgentEvents(tenantId);

  return (
    <DashboardClient
      kpis={kpis}
      recentLeads={recentLeads}
      initialEvents={initialEvents}
    />
  );
}
