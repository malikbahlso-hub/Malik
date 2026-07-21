import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { LeadForm } from "../lead-form";
import { StageSelect } from "../stage-select";
import { NoteForm } from "../note-form";
import { QuickTaskForm } from "../quick-task-form";
import { CallLogForm } from "../call-log-form";
import { EmailLogForm } from "../email-log-form";
import { updateLead, deleteLead, markLeadLost } from "../actions";
import { StatusCheckbox } from "../../tasks/status-checkbox";
import { DeleteButton } from "@/components/ui/delete-button";
import { leadSourceLabels, activityTypeLabels, callOutcomeLabels, quoteStatusLabels } from "@/lib/labels";
import { calculateQuoteTotal } from "@/lib/quote-total";
import { LeadStage } from "@/generated/prisma/enums";

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const [lead, companies, contacts, owners] = await Promise.all([
    prisma.lead.findFirst({
      where: { id, tenantId: user.tenantId },
      include: {
        company: true,
        contact: true,
        owner: true,
        activities: { orderBy: { createdAt: "desc" }, include: { user: true } },
        tasks: { orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }] },
        callLogs: { orderBy: { calledAt: "desc" } },
        emailMessages: { orderBy: { sentAt: "desc" } },
        quotes: { orderBy: { createdAt: "desc" }, include: { items: true } },
      },
    }),
    prisma.company.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.contact.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { lastName: "asc" },
      select: { id: true, firstName: true, lastName: true },
    }),
    prisma.user.findMany({
      where: { tenantId: user.tenantId, role: { in: [Role.GESCHAEFTSFUEHRER, Role.PARTNER] } },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!lead) notFound();

  const boundUpdate = updateLead.bind(null, lead.id);
  const boundDelete = deleteLead.bind(null, lead.id);
  const boundMarkLost = markLeadLost.bind(null, lead.id);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">{lead.title}</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Quelle: {leadSourceLabels[lead.source]}
            {lead.company && <> · {lead.company.name}</>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StageSelect leadId={lead.id} stage={lead.stage} />
          <DeleteButton action={boundDelete} confirmText="Lead wirklich löschen?" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="space-y-8">
          <LeadForm
            action={boundUpdate}
            companies={companies}
            contacts={contacts}
            owners={owners}
            defaultValues={{
              title: lead.title,
              source: lead.source,
              value: lead.value ? lead.value.toString() : "",
              companyId: lead.companyId ?? "",
              contactId: lead.contactId ?? "",
              ownerId: lead.ownerId ?? "",
              notes: lead.notes ?? "",
            }}
          />

          {lead.stage !== LeadStage.VERLOREN && (
            <div className="rounded-lg border border-red-200 bg-red-50/50 p-4 dark:border-red-900 dark:bg-red-950/30">
              <h2 className="mb-2 text-sm font-semibold text-red-700 dark:text-red-400">
                Als verloren markieren
              </h2>
              <form action={boundMarkLost} className="flex gap-2">
                <input
                  name="lostReason"
                  placeholder="Grund (optional)"
                  className="flex-1 rounded-md border border-red-300 bg-white px-3 py-2 text-sm dark:border-red-900 dark:bg-zinc-950"
                />
                <button
                  type="submit"
                  className="rounded-md border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
                >
                  Verloren
                </button>
              </form>
            </div>
          )}
          {lead.stage === LeadStage.VERLOREN && lead.lostReason && (
            <p className="text-sm text-red-600 dark:text-red-400">
              Verlustgrund: {lead.lostReason}
            </p>
          )}

          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Aufgaben &amp; Wiedervorlagen
            </h2>
            <QuickTaskForm leadId={lead.id} />
            <ul className="mt-4 space-y-2">
              {lead.tasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center gap-3 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <StatusCheckbox taskId={task.id} status={task.status} />
                  <span className="flex-1">{task.title}</span>
                  {task.dueAt && (
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {task.dueAt.toLocaleString("de-DE")}
                    </span>
                  )}
                </li>
              ))}
              {lead.tasks.length === 0 && (
                <li className="text-sm text-zinc-500 dark:text-zinc-400">Keine Aufgaben.</li>
              )}
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Anrufe
            </h2>
            <CallLogForm leadId={lead.id} />
            <ul className="mt-4 space-y-2">
              {lead.callLogs.map((call) => (
                <li
                  key={call.id}
                  className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{callOutcomeLabels[call.outcome]}</span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {call.calledAt.toLocaleString("de-DE")}
                    </span>
                  </div>
                  {call.notes && (
                    <p className="mt-1 text-zinc-600 dark:text-zinc-400">{call.notes}</p>
                  )}
                </li>
              ))}
              {lead.callLogs.length === 0 && (
                <li className="text-sm text-zinc-500 dark:text-zinc-400">Keine Anrufe protokolliert.</li>
              )}
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              E-Mails
            </h2>
            <EmailLogForm leadId={lead.id} />
            <ul className="mt-4 space-y-2">
              {lead.emailMessages.map((mail) => (
                <li
                  key={mail.id}
                  className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{mail.subject}</span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {mail.sentAt.toLocaleString("de-DE")}
                    </span>
                  </div>
                  {mail.bodyPreview && (
                    <p className="mt-1 text-zinc-600 dark:text-zinc-400">{mail.bodyPreview}</p>
                  )}
                </li>
              ))}
              {lead.emailMessages.length === 0 && (
                <li className="text-sm text-zinc-500 dark:text-zinc-400">Keine E-Mails protokolliert.</li>
              )}
            </ul>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Angebote
              </h2>
              <Link
                href={`/quotes/new?leadId=${lead.id}`}
                className="text-sm font-medium text-zinc-600 hover:underline dark:text-zinc-400"
              >
                + Angebot erstellen
              </Link>
            </div>
            <ul className="space-y-2">
              {lead.quotes.map((quote) => (
                <li
                  key={quote.id}
                  className="flex items-center justify-between rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <Link href={`/quotes/${quote.id}`} className="font-medium hover:underline">
                    {quote.quoteNumber}
                  </Link>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {quoteStatusLabels[quote.status]} ·{" "}
                    {calculateQuoteTotal(quote.items).toLocaleString("de-DE", {
                      minimumFractionDigits: 2,
                    })}{" "}
                    €
                  </span>
                </li>
              ))}
              {lead.quotes.length === 0 && (
                <li className="text-sm text-zinc-500 dark:text-zinc-400">Keine Angebote.</li>
              )}
            </ul>
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Verlauf
          </h2>
          <NoteForm leadId={lead.id} />
          <ul className="mt-4 space-y-3">
            {lead.activities.map((activity) => (
              <li
                key={activity.id}
                className="rounded-md border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{activityTypeLabels[activity.type]}</span>
                  <span>{activity.createdAt.toLocaleString("de-DE")}</span>
                </div>
                <p className="mt-1 text-zinc-800 dark:text-zinc-200">{activity.message}</p>
                {activity.user && (
                  <p className="mt-1 text-xs text-zinc-400">von {activity.user.name}</p>
                )}
              </li>
            ))}
            {lead.activities.length === 0 && (
              <li className="text-sm text-zinc-500 dark:text-zinc-400">Noch keine Einträge.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
