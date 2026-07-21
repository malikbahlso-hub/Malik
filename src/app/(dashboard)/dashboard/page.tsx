import { requireRole } from "@/lib/auth";
import { Role, LeadStage, TaskStatus, QuoteStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { StatTile } from "@/components/ui/stat-tile";
import { PipelineChart, type StageStat } from "./pipeline-chart";
import { calculateQuoteTotal } from "@/lib/quote-total";

const WON_STAGES: LeadStage[] = [LeadStage.ABSCHLUSS, LeadStage.KUNDENBETREUUNG];

export default async function DashboardPage() {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const tenantId = user.tenantId;

  const [
    companyCount,
    contactCount,
    leadCount,
    stageGroups,
    overdueTaskCount,
    acceptedQuotes,
  ] = await Promise.all([
    prisma.company.count({ where: { tenantId } }),
    prisma.contact.count({ where: { tenantId } }),
    prisma.lead.count({ where: { tenantId } }),
    prisma.lead.groupBy({
      by: ["stage"],
      where: { tenantId },
      _count: { _all: true },
      _sum: { value: true },
    }),
    prisma.task.count({
      where: {
        tenantId,
        status: { not: TaskStatus.ERLEDIGT },
        dueAt: { lt: new Date() },
      },
    }),
    prisma.quote.findMany({
      where: { tenantId, status: QuoteStatus.ANGENOMMEN },
      include: { items: true },
    }),
  ]);

  const stats: StageStat[] = stageGroups.map((g) => ({
    stage: g.stage,
    count: g._count._all,
    value: g._sum.value ? Number(g._sum.value.toString()) : 0,
  }));

  const wonCount = stats
    .filter((s) => WON_STAGES.includes(s.stage))
    .reduce((sum, s) => sum + s.count, 0);
  const lostCount = stats.find((s) => s.stage === LeadStage.VERLOREN)?.count ?? 0;
  const decidedCount = wonCount + lostCount;
  const conversionRate = decidedCount > 0 ? (wonCount / decidedCount) * 100 : 0;

  const revenue = stats
    .filter((s) => WON_STAGES.includes(s.stage))
    .reduce((sum, s) => sum + s.value, 0);

  const acceptedQuoteTotal = acceptedQuotes.reduce(
    (sum, quote) => sum + calculateQuoteTotal(quote.items),
    0,
  );

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Übersicht</h1>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatTile
          label="Umsatz (gewonnene Leads)"
          value={`${revenue.toLocaleString("de-DE", { minimumFractionDigits: 2 })} €`}
        />
        <StatTile
          label="Conversion-Rate"
          value={`${conversionRate.toLocaleString("de-DE", { maximumFractionDigits: 1 })} %`}
          sublabel={`${wonCount} gewonnen · ${lostCount} verloren`}
        />
        <StatTile label="Angenommene Angebote" value={`${acceptedQuoteTotal.toLocaleString("de-DE", { minimumFractionDigits: 2 })} €`} />
        <StatTile
          label="Überfällige Aufgaben"
          value={String(overdueTaskCount)}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatTile label="Firmen" value={String(companyCount)} />
        <StatTile label="Kontakte" value={String(contactCount)} />
        <StatTile label="Leads" value={String(leadCount)} />
      </div>

      <div>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Pipeline-Übersicht
        </h2>
        <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <PipelineChart stats={stats} />
        </div>
      </div>
    </div>
  );
}
