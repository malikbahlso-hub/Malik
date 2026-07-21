"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { taskStatusLabels } from "@/lib/labels";
import { TaskStatus } from "@/generated/prisma/enums";
import type { ActionState } from "@/app/(auth)/actions";

export function TaskForm({
  action,
  leads,
  contacts,
  assignees,
  showStatus,
  defaultValues,
}: {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  leads: { id: string; title: string }[];
  contacts: { id: string; firstName: string; lastName: string }[];
  assignees: { id: string; name: string }[];
  showStatus?: boolean;
  defaultValues?: {
    title?: string;
    description?: string;
    dueAt?: string;
    status?: string;
    leadId?: string;
    contactId?: string;
    assigneeId?: string;
  };
}) {
  const [state, formAction] = useActionState(action, null);

  return (
    <form action={formAction} className="max-w-xl space-y-4">
      <Field label="Titel" name="title" required defaultValue={defaultValues?.title} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Beschreibung
        </span>
        <textarea
          name="description"
          defaultValue={defaultValues?.description}
          rows={3}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        />
      </label>

      <Field label="Fällig am" name="dueAt" type="datetime-local" defaultValue={defaultValues?.dueAt} />

      {showStatus && (
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Status
          </span>
          <select
            name="status"
            defaultValue={defaultValues?.status ?? TaskStatus.OFFEN}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            {Object.values(TaskStatus).map((s) => (
              <option key={s} value={s}>
                {taskStatusLabels[s]}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Lead
        </span>
        <select
          name="leadId"
          defaultValue={defaultValues?.leadId ?? ""}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <option value="">— Keiner —</option>
          {leads.map((lead) => (
            <option key={lead.id} value={lead.id}>
              {lead.title}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Kontakt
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
          Zugewiesen an
        </span>
        <select
          name="assigneeId"
          defaultValue={defaultValues?.assigneeId ?? ""}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <option value="">— Nicht zugewiesen —</option>
          {assignees.map((assignee) => (
            <option key={assignee.id} value={assignee.id}>
              {assignee.name}
            </option>
          ))}
        </select>
      </label>

      {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      <SubmitButton>Speichern</SubmitButton>
    </form>
  );
}
