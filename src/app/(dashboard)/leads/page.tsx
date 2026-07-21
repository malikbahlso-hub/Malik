import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { KanbanBoard } from "./kanban-board";

export default async function LeadsPage() {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const leads = await prisma.lead.findMany({
    where: { tenantId: user.tenantId },
    orderBy: { createdAt: "desc" },
    include: { company: { select: { name: true } }, owner: { select: { name: true } } },
  });

  const kanbanLeads = leads.map((lead) => ({
    id: lead.id,
    title: lead.title,
    stage: lead.stage,
    value: lead.value ? lead.value.toString() : null,
    company: lead.company,
    owner: lead.owner,
  }));

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Pipeline</h1>
        <Link
          href="/leads/new"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Neuer Lead
        </Link>
      </div>
      <KanbanBoard leads={kanbanLeads} />
    </div>
  );
}
