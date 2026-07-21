import { leadStageLabels } from "@/lib/labels";
import { LeadStage } from "@/generated/prisma/enums";

const FUNNEL_STAGES: LeadStage[] = [
  LeadStage.LEAD,
  LeadStage.QUALIFIZIERUNG,
  LeadStage.ANGEBOT,
  LeadStage.ABSCHLUSS,
  LeadStage.KUNDENBETREUUNG,
];

// Ordinal blue ramp (sequential hue, steps 250->600), same hex in light & dark per palette spec.
const FUNNEL_COLORS: Record<string, string> = {
  [LeadStage.LEAD]: "#86b6ef",
  [LeadStage.QUALIFIZIERUNG]: "#5598e7",
  [LeadStage.ANGEBOT]: "#2a78d6",
  [LeadStage.ABSCHLUSS]: "#1c5cab",
  [LeadStage.KUNDENBETREUUNG]: "#184f95",
};

const LOST_COLOR = "#d03b3b"; // status: critical

export type StageStat = { stage: LeadStage; count: number; value: number };

export function PipelineChart({ stats }: { stats: StageStat[] }) {
  const byStage = new Map(stats.map((s) => [s.stage, s]));
  const maxCount = Math.max(1, ...stats.map((s) => s.count));

  function statFor(stage: LeadStage) {
    const stat = byStage.get(stage);
    return { count: stat?.count ?? 0, value: stat?.value ?? 0 };
  }

  const rows = [
    ...FUNNEL_STAGES.map((stage) => ({
      stage,
      color: FUNNEL_COLORS[stage],
      ...statFor(stage),
    })),
    {
      stage: LeadStage.VERLOREN,
      color: LOST_COLOR,
      ...statFor(LeadStage.VERLOREN),
    },
  ];

  return (
    <div className="space-y-3">
      {rows.map((row) => {
        const widthPct = Math.max(2, (row.count / maxCount) * 100);
        return (
          <div key={row.stage} className="group flex items-center gap-3">
            <div className="w-32 shrink-0 text-sm text-zinc-600 dark:text-zinc-400">
              {leadStageLabels[row.stage]}
            </div>
            <div className="relative h-4 flex-1 rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                title={`${row.count} Lead(s) · ${row.value.toLocaleString("de-DE", {
                  minimumFractionDigits: 2,
                })} €`}
                className="h-4 rounded-full transition-all"
                style={{ width: `${widthPct}%`, backgroundColor: row.color }}
              />
            </div>
            <div className="w-10 shrink-0 text-right text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {row.count}
            </div>
          </div>
        );
      })}
    </div>
  );
}
