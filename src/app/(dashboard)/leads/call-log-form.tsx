"use client";

import { useRef } from "react";
import { logCall } from "./call-actions";
import { callOutcomeLabels } from "@/lib/labels";
import { CallDirection, CallOutcome } from "@/generated/prisma/enums";

export function CallLogForm({ leadId }: { leadId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const boundAction = logCall.bind(null, leadId);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await boundAction(formData);
        formRef.current?.reset();
      }}
      className="grid grid-cols-2 gap-2 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950"
    >
      <select
        name="direction"
        required
        defaultValue=""
        className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      >
        <option value="" disabled>
          Richtung…
        </option>
        <option value={CallDirection.AUSGEHEND}>Ausgehend</option>
        <option value={CallDirection.EINGEHEND}>Eingehend</option>
      </select>
      <select
        name="outcome"
        required
        defaultValue=""
        className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      >
        <option value="" disabled>
          Ergebnis…
        </option>
        {Object.values(CallOutcome).map((o) => (
          <option key={o} value={o}>
            {callOutcomeLabels[o]}
          </option>
        ))}
      </select>
      <input
        name="durationSec"
        type="number"
        min={0}
        placeholder="Dauer (Sek.)"
        className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      />
      <input
        name="notes"
        placeholder="Notiz…"
        className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      />
      <button
        type="submit"
        className="col-span-2 rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        Anruf protokollieren
      </button>
    </form>
  );
}
