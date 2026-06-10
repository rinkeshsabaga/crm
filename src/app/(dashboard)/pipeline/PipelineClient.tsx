"use client";

import { useState } from "react";
import Link from "next/link";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useDroppable } from "@dnd-kit/core";
import { TrendingUp, Flame, Thermometer, Snowflake, GripVertical, DollarSign, GitBranch } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import type { Lead, Opportunity, DealStage } from "@/lib/db/schema";

const STAGES: { id: DealStage; label: string; color: string }[] = [
  { id: "prospect", label: "Prospect", color: "hsl(220,20%,50%)" },
  { id: "qualified", label: "Qualified", color: "hsl(188,100%,60%)" },
  { id: "proposal", label: "Proposal", color: "hsl(213,82%,44%)" },
  { id: "negotiation", label: "Negotiation", color: "hsl(38,92%,60%)" },
  { id: "closed_won", label: "Closed Won", color: "hsl(158,64%,52%)" },
  { id: "closed_lost", label: "Closed Lost", color: "hsl(354,80%,62%)" },
];

const PRIORITY_CONFIG = {
  hot: { icon: Flame, color: "text-[hsl(var(--status-hot))]", badgeClass: "badge-hot" },
  warm: { icon: Thermometer, color: "text-[hsl(var(--status-warm))]", badgeClass: "badge-warm" },
  cold: { icon: Snowflake, color: "text-[hsl(var(--status-cold))]", badgeClass: "badge-cold" },
};

function KanbanCard({ lead, overlay }: { lead: Lead; overlay?: boolean }) {
  const pc = PRIORITY_CONFIG[lead.priority];
  const Icon = pc.icon;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: lead.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  const card = (
    <div
      className={cn(
        "elevated p-3.5 cursor-grab active:cursor-grabbing",
        "hover:border-[hsl(var(--border-brand))] transition-all duration-200",
        overlay && "rotate-1 shadow-lg glow-brand"
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-[hsl(var(--brand-glow))] border border-[hsl(var(--border-subtle))] text-[11px] font-bold text-[hsl(var(--brand))] flex-shrink-0">
            {lead.first_name[0]}{lead.last_name[0]}
          </div>
          <div className="min-w-0">
            <Link
              href={`/leads/${lead.id}`}
              onClick={(e) => e.stopPropagation()}
              className="text-xs font-semibold text-[hsl(var(--text-primary))] truncate hover:text-[hsl(var(--brand))] transition-colors block"
            >
              {lead.first_name} {lead.last_name}
            </Link>
            <p className="text-[10px] text-[hsl(var(--text-muted))] truncate">{lead.company}</p>
          </div>
        </div>
        <div className="flex items-center">
          <GripVertical className="w-3.5 h-3.5 text-[hsl(var(--text-muted))] flex-shrink-0" />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className={cn("flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md", pc.badgeClass)}>
          <Icon className="w-2.5 h-2.5" />
          {lead.priority.toUpperCase()}
        </span>

        <div className="flex items-center gap-1">
          <TrendingUp className="w-3 h-3 text-[hsl(var(--accent-emerald))]" />
          <span className="text-[11px] font-bold text-[hsl(var(--accent-emerald))]">
            {lead.win_probability}%
          </span>
        </div>
      </div>

      {lead.deal_value && (
        <div className="flex items-center gap-1 mt-2 pt-2 border-t border-[hsl(var(--border-subtle))]">
          <DollarSign className="w-3 h-3 text-[hsl(var(--text-muted))]" />
          <span className="text-xs font-semibold text-[hsl(var(--text-primary))]">
            {formatCurrency(lead.deal_value)}
          </span>
        </div>
      )}
    </div>
  );

  if (overlay) return card;

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {card}
    </div>
  );
}

function KanbanColumn({
  stage,
  leads,
  isOver,
}: {
  stage: (typeof STAGES)[0];
  leads: Lead[];
  isOver: boolean;
}) {
  const { setNodeRef } = useDroppable({ id: stage.id });
  const totalValue = leads.reduce((s, l) => s + (l.deal_value ?? 0), 0);

  return (
    <div className="flex flex-col gap-3 min-w-[250px] w-[250px]">
      {/* Column Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: stage.color }} />
          <span className="text-xs font-semibold text-[hsl(var(--text-primary))]">{stage.label}</span>
          <span className="flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[hsl(var(--bg-elevated))] text-[10px] font-bold text-[hsl(var(--text-muted))]">
            {leads.length}
          </span>
        </div>
        {totalValue > 0 && (
          <span className="text-[10px] text-[hsl(var(--text-muted))]">{formatCurrency(totalValue)}</span>
        )}
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={cn(
          "flex flex-col gap-2 min-h-[360px] p-2 rounded-lg transition-all duration-200",
          isOver
            ? "drop-zone-active"
            : "bg-[hsl(var(--bg-surface))] border border-[hsl(var(--border-subtle))]"
        )}
      >
        <SortableContext items={leads.map((l) => l.id)} strategy={verticalListSortingStrategy}>
          {leads.map((lead) => (
            <KanbanCard key={lead.id} lead={lead} />
          ))}
        </SortableContext>

        {leads.length === 0 && (
          <div className="flex items-center justify-center flex-1 min-h-[80px]">
            <p className="text-xs text-[hsl(var(--text-muted))]">Drop here</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function PipelineClient({
  initialLeads,
  initialOpportunities,
}: {
  initialLeads: Lead[];
  initialOpportunities: Opportunity[];
}) {
  const [leads, setLeads] = useState(initialLeads);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const getStageLeads = (stageId: DealStage) =>
    leads.filter((l) => l.stage === stageId).sort((a, b) => b.win_probability - a.win_probability);

  const activeLead = leads.find((l) => l.id === activeId);

  const handleDragStart = (e: DragStartEvent) => {
    setActiveId(String(e.active.id));
  };

  const handleDragOver = (e: { over: { id: string } | null }) => {
    setOverId(e.over?.id ?? null);
  };

  const handleDragEnd = async (e: DragEndEvent) => {
    const { active, over } = e;
    setActiveId(null);
    setOverId(null);

    if (!over) return;

    const leadId = String(active.id);
    const targetStage = STAGES.find(
      (s) => s.id === over.id || leads.find((l) => l.id === over.id)?.stage === s.id
    );

    if (!targetStage) return;

    // Optimistic update
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, stage: targetStage.id } : l))
    );

    // Persist to API (fire-and-forget)
    try {
      await fetch(`/api/v1/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-nexus-internal": "dashboard" },
        body: JSON.stringify({ stage: targetStage.id }),
      });
    } catch {
      // Silently fail — in production: revert optimistic update
    }
  };

  const totalPipelineValue = leads
    .filter((l) => !["closed_won", "closed_lost"].includes(l.stage))
    .reduce((s, l) => s + (l.deal_value ?? 0), 0);

  return (
    <div className="p-6 space-y-6">
      <section className="overflow-hidden rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]">
        <div className="flex flex-col gap-5 border-b border-[hsl(var(--border-subtle))] bg-[linear-gradient(180deg,hsl(var(--bg-surface)),hsl(var(--bg-base)))] p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[hsl(var(--brand))] text-white">
              <GitBranch className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold text-[hsl(var(--text-primary))]">Opportunity Pipeline</h2>
                <span className="rounded-md border border-[hsla(var(--accent-emerald),0.2)] bg-[hsla(var(--accent-emerald),0.1)] px-2 py-1 text-xs font-semibold text-[hsl(var(--accent-emerald))]">
                  {formatCurrency(totalPipelineValue)}
                </span>
              </div>
              <p className="mt-1 max-w-2xl text-sm text-[hsl(var(--text-muted))]">
                Drag opportunities across stages and keep the in-memory CRM state in sync.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]">
            <div className="border-r border-[hsl(var(--border-subtle))] px-4 py-3">
              <p className="text-[11px] font-semibold uppercase text-[hsl(var(--text-muted))]">Active</p>
              <p className="text-sm font-semibold text-[hsl(var(--text-primary))]">
                {leads.filter((l) => !["closed_won", "closed_lost"].includes(l.stage)).length} leads
              </p>
            </div>
            <div className="px-4 py-3">
              <p className="text-[11px] font-semibold uppercase text-[hsl(var(--text-muted))]">Stages</p>
              <p className="text-sm font-semibold text-[hsl(var(--text-primary))]">{STAGES.length} columns</p>
            </div>
          </div>
        </div>
      </section>

      {/* Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver as never}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))] p-4 pb-5">
          {STAGES.map((stage) => (
            <KanbanColumn
              key={stage.id}
              stage={stage}
              leads={getStageLeads(stage.id)}
              isOver={overId === stage.id}
            />
          ))}
        </div>

        <DragOverlay>
          {activeLead && <KanbanCard lead={activeLead} overlay />}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
