"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { roleLabels } from "@/lib/labels";
import { Role } from "@/generated/prisma/enums";
import { inviteTeamMember } from "./actions";

export function InviteForm() {
  const [state, formAction] = useActionState(inviteTeamMember, null);

  return (
    <form action={formAction} className="max-w-xl space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Name" name="name" required />
        <Field label="E-Mail" name="email" type="email" required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Initiales Passwort" name="password" type="password" required placeholder="Mind. 8 Zeichen" />
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Rolle
          </span>
          <select
            name="role"
            defaultValue={Role.PARTNER}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            <option value={Role.PARTNER}>{roleLabels.PARTNER}</option>
            <option value={Role.GESCHAEFTSFUEHRER}>{roleLabels.GESCHAEFTSFUEHRER}</option>
          </select>
        </label>
      </div>
      {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      <SubmitButton>Teammitglied anlegen</SubmitButton>
    </form>
  );
}
