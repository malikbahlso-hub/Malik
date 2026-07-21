"use client";

import { useState, useTransition } from "react";
import { runInactivityAutomationsNow } from "./actions";

export function RunNowButton() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<number | null>(null);

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const created = await runInactivityAutomationsNow();
            setResult(created);
          })
        }
        className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
      >
        {isPending ? "Prüfe…" : "Inaktivitäts-Regeln jetzt ausführen"}
      </button>
      {result !== null && (
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          {result} Aufgabe(n) erstellt
        </span>
      )}
    </div>
  );
}
