"use client";

import { useActionState, useState } from "react";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { automationTriggerLabels, leadStageLabels } from "@/lib/labels";
import { AutomationTrigger, LeadStage } from "@/generated/prisma/enums";
import { createAutomationRule } from "./actions";

export function RuleForm() {
  const [state, formAction] = useActionState(createAutomationRule, null);
  const [trigger, setTrigger] = useState<AutomationTrigger>(AutomationTrigger.LEAD_INAKTIV);

  return (
    <form action={formAction} className="max-w-xl space-y-4">
      <Field label="Name der Regel" name="name" required placeholder="z.B. Follow-up nach 7 Tagen" />

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Auslöser
        </span>
        <select
          name="trigger"
          value={trigger}
          onChange={(e) => setTrigger(e.target.value as AutomationTrigger)}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        >
          {Object.values(AutomationTrigger).map((t) => (
            <option key={t} value={t}>
              {automationTriggerLabels[t]}
            </option>
          ))}
        </select>
      </label>

      {trigger === AutomationTrigger.LEAD_INAKTIV && (
        <Field
          label="Tage ohne Kontakt"
          name="thresholdDays"
          type="number"
          required
          placeholder="z.B. 7"
        />
      )}

      {trigger === AutomationTrigger.LEAD_STAGE_GEAENDERT && (
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Bei Erreichen der Stage
          </span>
          <select
            name="stage"
            defaultValue={LeadStage.ANGEBOT}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            {Object.values(LeadStage).map((s) => (
              <option key={s} value={s}>
                {leadStageLabels[s]}
              </option>
            ))}
          </select>
        </label>
      )}

      <Field
        label="Aufgaben-Titel"
        name="taskTitleTemplate"
        required
        placeholder="Follow-up bei {{lead}}"
      />
      <p className="-mt-2 text-xs text-zinc-400">
        {"{{lead}}"} wird durch den Lead-Titel ersetzt.
      </p>

      <Field
        label="Fällig in (Tagen)"
        name="taskDueInDays"
        type="number"
        required
        defaultValue="1"
      />

      {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      <SubmitButton>Regel anlegen</SubmitButton>
    </form>
  );
}
