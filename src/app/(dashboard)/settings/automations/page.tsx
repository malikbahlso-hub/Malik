import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { RuleForm } from "./rule-form";
import { RuleToggle } from "./rule-toggle";
import { RunNowButton } from "./run-now-button";
import { deleteAutomationRule } from "./actions";
import { DeleteButton } from "@/components/ui/delete-button";
import { automationTriggerLabels, leadStageLabels } from "@/lib/labels";
import { AutomationTrigger } from "@/generated/prisma/enums";

export default async function AutomationsSettingsPage() {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER]);

  const rules = await prisma.automationRule.findMany({
    where: { tenantId: user.tenantId },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Automatisierungen</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Stage-Wechsel-Regeln greifen sofort. Inaktivitäts-Regeln werden regelmäßig geprüft –
          in Produktion per Cron-Job gegen <code>/api/automations/run</code>, hier manuell über
          den Button unten.
        </p>
      </div>

      <RunNowButton />

      {rules.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Noch keine Regeln angelegt.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Auslöser</th>
                <th className="px-4 py-3">Aufgabe</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {rules.map((rule) => (
                <tr key={rule.id}>
                  <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                    {rule.name}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {automationTriggerLabels[rule.trigger]}
                    {rule.trigger === AutomationTrigger.LEAD_INAKTIV &&
                      ` (${rule.thresholdDays} Tage)`}
                    {rule.trigger === AutomationTrigger.LEAD_STAGE_GEAENDERT &&
                      rule.stage &&
                      ` (${leadStageLabels[rule.stage]})`}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {rule.taskTitleTemplate}
                  </td>
                  <td className="px-4 py-3">
                    <RuleToggle ruleId={rule.id} isActive={rule.isActive} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DeleteButton
                      action={deleteAutomationRule.bind(null, rule.id)}
                      confirmText="Regel wirklich löschen?"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Neue Regel
        </h2>
        <RuleForm />
      </div>
    </div>
  );
}
