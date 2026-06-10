import { getLeads, DEMO_TENANT_ID } from "@/lib/db/store";
import { LeadsClient } from "./LeadsClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Leads" };

export default async function LeadsPage() {
  const leads = getLeads(DEMO_TENANT_ID);
  return <LeadsClient initialLeads={leads} />;
}
