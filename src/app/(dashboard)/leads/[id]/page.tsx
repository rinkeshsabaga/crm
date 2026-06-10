import { getLead, getInteractionHistory, DEMO_TENANT_ID } from "@/lib/db/store";
import { notFound } from "next/navigation";
import { LeadDetailClient } from "./LeadDetailClient";

export const dynamic = "force-dynamic";

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lead = getLead(DEMO_TENANT_ID, id);
  if (!lead) notFound();
  const history = getInteractionHistory(DEMO_TENANT_ID, id);
  return <LeadDetailClient lead={lead} history={history} />;
}
