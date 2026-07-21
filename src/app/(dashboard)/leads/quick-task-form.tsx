"use client";

import { useRef } from "react";
import { quickCreateLeadTask } from "../tasks/actions";

export function QuickTaskForm({ leadId }: { leadId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const boundAction = quickCreateLeadTask.bind(null, leadId);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await boundAction(formData);
        formRef.current?.reset();
      }}
      className="flex flex-wrap gap-2"
    >
      <input
        name="title"
        required
        placeholder="Neue Aufgabe / Wiedervorlage…"
        className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
      />
      <input
        name="dueAt"
        type="datetime-local"
        className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
      />
      <button
        type="submit"
        className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
      >
        Hinzufügen
      </button>
    </form>
  );
}
