"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "../actions";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

export default function RegisterPage() {
  const [state, formAction] = useActionState(registerAction, null);

  return (
    <div>
      <h1 className="mb-6 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        Firma registrieren
      </h1>
      <form action={formAction} className="space-y-4">
        <Field label="Firmenname" name="companyName" required placeholder="Acme Vertrieb GmbH" />
        <Field label="Ihr Name" name="name" required autoComplete="name" />
        <Field label="E-Mail" name="email" type="email" required autoComplete="email" />
        <Field
          label="Passwort"
          name="password"
          type="password"
          required
          autoComplete="new-password"
          placeholder="Mind. 8 Zeichen"
        />
        {state?.error && (
          <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
        )}
        <SubmitButton>Konto erstellen</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Schon registriert?{" "}
        <Link href="/login" className="font-medium text-zinc-900 underline dark:text-zinc-100">
          Anmelden
        </Link>
      </p>
    </div>
  );
}
