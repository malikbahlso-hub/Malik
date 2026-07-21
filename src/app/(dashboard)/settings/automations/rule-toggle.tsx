"use client";

import { useTransition } from "react";
import { setAutomationRuleActive } from "./actions";

export function RuleToggle({ ruleId, isActive }: { ruleId: string; isActive: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => setAutomationRuleActive(ruleId, !isActive))}
      className={`rounded-md border px-3 py-1 text-xs font-medium disabled:opacity-50 ${
        isActive
          ? "border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
          : "border-green-300 text-green-700 hover:bg-green-50 dark:border-green-900 dark:text-green-400"
      }`}
    >
      {isActive ? "Deaktivieren" : "Aktivieren"}
    </button>
  );
}
