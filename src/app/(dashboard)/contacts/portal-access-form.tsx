"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { createPortalAccess } from "./portal-actions";
import type { ActionState } from "@/app/(auth)/actions";

export function PortalAccessForm({ contactId, defaultEmail }: { contactId: string; defaultEmail: string }) {
  const boundAction = createPortalAccess.bind(null, contactId) as (
    prevState: ActionState,
    formData: FormData,
  ) => Promise<ActionState>;
  const [state, formAction] = useActionState(boundAction, null);

  return (
    <form action={formAction} className="max-w-md space-y-4">
      <Field label="E-Mail (Login)" name="email" type="email" required defaultValue={defaultEmail} />
      <Field
        label="Initiales Passwort"
        name="password"
        type="password"
        required
        placeholder="Mind. 8 Zeichen"
      />
      {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      <SubmitButton>Portalzugang einrichten</SubmitButton>
    </form>
  );
}
