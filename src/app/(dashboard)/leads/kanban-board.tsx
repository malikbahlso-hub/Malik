"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { updateLeadStage } from "./actions";
import { leadStageLabels } from "@/lib/labels";
import { LeadStage } from "@/generated/prisma/enums";

export type KanbanLead = {
  id: string;
  title: string;
  value: string | null;
  stage: LeadStage;
  company: { name: string } | null;
  owner: { name: string } | null;
};

const COLUMNS: LeadStage[] = [
  LeadStage.LEAD,
  LeadStage.QUALIFIZIERUNG,
  LeadStage.ANGEBOT,
  LeadStage.ABSCHLUSS,
  LeadStage.KUNDENBETREUUNG,
  LeadStage.VERLOREN,
];

export function KanbanBoard({ leads }: { leads: KanbanLead[] }) {
  const [isPending, startTransition] = useTransition();
  const [dragLeadId, setDragLeadId] = useState<string | null>(null);
  const [localLeads, setLocalLeads] = useState(leads);

  function handleDrop(stage: LeadStage) {
    if (!dragLeadId) return;
    const leadId = dragLeadId;
    setDragLeadId(null);

    setLocalLeads((prev) =>
      prev.map((lead) => (lead.id === leadId ? { ...lead, stage } : lead)),
    );

    startTransition(async () => {
      await updateLeadStage(leadId, stage);
    });
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {COLUMNS.map((stage) => {
        const columnLeads = localLeads.filter((lead) => lead.stage === stage);
        return (
          <div
            key={stage}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(stage)}
            className="w-72 shrink-0 rounded-lg border border-zinc-200 bg-zinc-100/60 dark:border-zinc-800 dark:bg-zinc-900/60"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
              <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                {leadStageLabels[stage]}
              </span>
              <span className="text-xs text-zinc-400">{columnLeads.length}</span>
            </div>
            <div className="flex min-h-[120px] flex-col gap-2 p-2">
              {columnLeads.map((lead) => (
                <div
                  key={lead.id}
                  draggable
                  onDragStart={() => setDragLeadId(lead.id)}
                  className={`cursor-grab rounded-md border border-zinc-200 bg-white p-3 text-sm shadow-sm transition dark:border-zinc-700 dark:bg-zinc-950 ${
                    isPending && dragLeadId === lead.id ? "opacity-50" : ""
                  }`}
                >
                  <Link href={`/leads/${lead.id}`} className="font-medium hover:underline">
                    {lead.title}
                  </Link>
                  {lead.company && (
                    <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {lead.company.name}
                    </div>
                  )}
                  <div className="mt-1 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span>{lead.owner?.name ?? "Nicht zugewiesen"}</span>
                    {lead.value && <span>{lead.value} €</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
