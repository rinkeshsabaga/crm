import { getLeads, getOpportunities, DEMO_TENANT_ID } from "@/lib/db/store";
import { PipelineClient } from "./PipelineClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Pipeline" };

export default async function PipelinePage() {
  const leads = getLeads(DEMO_TENANT_ID);
  const opportunities = getOpportunities(DEMO_TENANT_ID);
  return <PipelineClient initialLeads={leads} initialOpportunities={opportunities} />;
}
