import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { Role, QuoteStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { leadStageLabels, quoteStatusLabels } from "@/lib/labels";
import { calculateQuoteTotal } from "@/lib/quote-total";
import { QuoteResponseButtons } from "./quote-response-buttons";

export default async function PortalLeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireRole([Role.KUNDE]);

  if (!user.customerContactId) notFound();

  const lead = await prisma.lead.findFirst({
    where: { id, contactId: user.customerContactId, tenantId: user.tenantId },
    include: {
      quotes: { include: { items: true }, orderBy: { createdAt: "desc" } },
      tasks: { orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }] },
      activities: {
        where: { type: { not: "NOTIZ" } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!lead) notFound();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">{lead.title}</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Status: {leadStageLabels[lead.stage]}
        </p>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Angebote
        </h2>
        {lead.quotes.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Keine Angebote vorhanden.</p>
        ) : (
          <ul className="space-y-2">
            {lead.quotes.map((quote) => (
              <li
                key={quote.id}
                className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div>
                  <Link
                    href={`/quotes/${quote.id}/print`}
                    target="_blank"
                    className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
                  >
                    {quote.quoteNumber}
                  </Link>
                  <div className="text-zinc-500 dark:text-zinc-400">
                    {calculateQuoteTotal(quote.items).toLocaleString("de-DE", {
                      minimumFractionDigits: 2,
                    })}{" "}
                    € · {quoteStatusLabels[quote.status]}
                  </div>
                </div>
                {quote.status === QuoteStatus.VERSENDET && (
                  <QuoteResponseButtons quoteId={quote.id} />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Offene Aufgaben
        </h2>
        {lead.tasks.filter((t) => t.status !== "ERLEDIGT").length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Keine offenen Aufgaben.</p>
        ) : (
          <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
            {lead.tasks
              .filter((t) => t.status !== "ERLEDIGT")
              .map((task) => (
                <li key={task.id} className="px-4 py-3 text-sm">
                  {task.title}
                </li>
              ))}
          </ul>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Verlauf
        </h2>
        <ul className="space-y-2">
          {lead.activities.map((activity) => (
            <li
              key={activity.id}
              className="rounded-md border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                {activity.createdAt.toLocaleString("de-DE")}
              </div>
              <p className="mt-1 text-zinc-800 dark:text-zinc-200">{activity.message}</p>
            </li>
          ))}
          {lead.activities.length === 0 && (
            <li className="text-sm text-zinc-500 dark:text-zinc-400">Keine Einträge.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
