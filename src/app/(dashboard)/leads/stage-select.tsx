"use client";

import { useTransition } from "react";
import { updateLeadStage } from "./actions";
import { leadStageLabels } from "@/lib/labels";
import { LeadStage } from "@/generated/prisma/enums";

export function StageSelect({ leadId, stage }: { leadId: string; stage: LeadStage }) {
  const [isPending, startTransition] = useTransition();

  return (
    <select
      defaultValue={stage}
      disabled={isPending}
      onChange={(e) => {
        const next = e.target.value as LeadStage;
        startTransition(() => updateLeadStage(leadId, next));
      }}
      className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
    >
      {Object.values(LeadStage).map((s) => (
        <option key={s} value={s}>
          {leadStageLabels[s]}
        </option>
      ))}
    </select>
  );
}
