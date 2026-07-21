"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ActionState } from "@/app/(auth)/actions";

export function CompanyForm({
  action,
  defaultValues,
}: {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  defaultValues?: {
    name?: string;
    website?: string;
    industry?: string;
    phone?: string;
    address?: string;
    notes?: string;
  };
}) {
  const [state, formAction] = useActionState(action, null);

  return (
    <form action={formAction} className="max-w-xl space-y-4">
      <Field label="Firmenname" name="name" required defaultValue={defaultValues?.name} />
      <Field label="Website" name="website" defaultValue={defaultValues?.website} placeholder="https://…" />
      <Field label="Branche" name="industry" defaultValue={defaultValues?.industry} />
      <Field label="Telefon" name="phone" defaultValue={defaultValues?.phone} />
      <Field label="Adresse" name="address" defaultValue={defaultValues?.address} />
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
