"use client";

import { useRef } from "react";
import { logEmail } from "./email-actions";
import { EmailDirection } from "@/generated/prisma/enums";

export function EmailLogForm({ leadId }: { leadId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const boundAction = logEmail.bind(null, leadId);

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
        <option value={EmailDirection.GESENDET}>Gesendet</option>
        <option value={EmailDirection.EMPFANGEN}>Empfangen</option>
      </select>
      <input
        name="subject"
        required
        placeholder="Betreff"
        className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      />
      <input
        name="bodyPreview"
        placeholder="Kurzbeschreibung (optional)"
        className="col-span-2 rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      />
      <button
        type="submit"
        className="col-span-2 rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        E-Mail protokollieren
      </button>
    </form>
  );
}
