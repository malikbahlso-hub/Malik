"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { leadSourceLabels } from "@/lib/labels";
import { LeadSource } from "@/generated/prisma/enums";
import type { ActionState } from "@/app/(auth)/actions";

export function LeadForm({
  action,
  companies,
  contacts,
  owners,
  defaultValues,
}: {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  companies: { id: string; name: string }[];
  contacts: { id: string; firstName: string; lastName: string }[];
  owners: { id: string; name: string }[];
  defaultValues?: {
    title?: string;
    source?: string;
    value?: string;
    companyId?: string;
    contactId?: string;
    ownerId?: string;
    notes?: string;
  };
}) {
  const [state, formAction] = useActionState(action, null);

  return (
    <form action={formAction} className="max-w-xl space-y-4">
      <Field label="Titel" name="title" required defaultValue={defaultValues?.title} />

      <div className="grid grid-cols-2 gap-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Quelle
          </span>
          <select
            name="source"
            defaultValue={defaultValues?.source ?? LeadSource.SELBST_GENERIERT}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            {Object.values(LeadSource).map((source) => (
              <option key={source} value={source}>
                {leadSourceLabels[source]}
              </option>
            ))}
          </select>
        </label>
        <Field label="Wert (EUR)" name="value" defaultValue={defaultValues?.value} placeholder="z.B. 5000" />
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Firma
        </span>
        <select
          name="companyId"
          defaultValue={defaultValues?.companyId ?? ""}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <option value="">— Keine —</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Ansprechpartner
        </span>
        <select
          name="contactId"
          defaultValue={defaultValues?.contactId ?? ""}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <option value="">— Keiner —</option>
          {contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.firstName} {contact.lastName}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Verantwortlich
        </span>
        <select
          name="ownerId"
          defaultValue={defaultValues?.ownerId ?? ""}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <option value="">— Nicht zugewiesen —</option>
          {owners.map((owner) => (
            <option key={owner.id} value={owner.id}>
              {owner.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Notizen
        </span>
        <textarea
          name="notes"
          defaultValue={defaultValues?.notes}
          rows={3}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        />
      </label>

      {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      <SubmitButton>Speichern</SubmitButton>
    </form>
  );
}
