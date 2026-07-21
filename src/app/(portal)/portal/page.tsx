import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Role, TaskStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { leadStageLabels } from "@/lib/labels";

export default async function PortalOverviewPage() {
  const user = await requireRole([Role.KUNDE]);

  if (!user.customerContactId) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Ihrem Konto ist kein Kontakt zugeordnet. Bitte wenden Sie sich an Ihren Ansprechpartner.
      </p>
    );
  }

  const [leads, openTasks] = await Promise.all([
    prisma.lead.findMany({
      where: { contactId: user.customerContactId },
      orderBy: { createdAt: "desc" },
      include: { quotes: true },
    }),
    prisma.task.findMany({
      where: { contactId: user.customerContactId, status: { not: TaskStatus.ERLEDIGT } },
      orderBy: { dueAt: "asc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Willkommen, {user.name}
      </h1>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Meine Vorgänge
        </h2>
        {leads.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Keine Vorgänge vorhanden.</p>
        ) : (
          <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
            {leads.map((lead) => (
              <li key={lead.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <Link href={`/portal/leads/${lead.id}`} className="font-medium hover:underline">
                  {lead.title}
                </Link>
                <span className="text-zinc-500 dark:text-zinc-400">
                  {leadStageLabels[lead.stage]}
                  {lead.quotes.length > 0 && ` · ${lead.quotes.length} Angebot(e)`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Offene Aufgaben
        </h2>
        {openTasks.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Keine offenen Aufgaben.</p>
        ) : (
          <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
            {openTasks.map((task) => (
              <li key={task.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span>{task.title}</span>
                {task.dueAt && (
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {task.dueAt.toLocaleDateString("de-DE")}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
