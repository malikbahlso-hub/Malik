"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ActionState } from "@/app/(auth)/actions";

export function ContactForm({
  action,
  companies,
  defaultValues,
}: {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  companies: { id: string; name: string }[];
  defaultValues?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    position?: string;
    companyId?: string;
    notes?: string;
  };
}) {
  const [state, formAction] = useActionState(action, null);

  return (
    <form action={formAction} className="max-w-xl space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Vorname" name="firstName" required defaultValue={defaultValues?.firstName} />
        <Field label="Nachname" name="lastName" required defaultValue={defaultValues?.lastName} />
      </div>
      <Field label="E-Mail" name="email" type="email" defaultValue={defaultValues?.email} />
      <Field label="Telefon" name="phone" defaultValue={defaultValues?.phone} />
      <Field label="Position" name="position" defaultValue={defaultValues?.position} />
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
