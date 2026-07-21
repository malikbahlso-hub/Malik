import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { QuoteForm } from "../quote-form";
import { createQuote } from "../actions";

export default async function NewQuotePage({
  searchParams,
}: {
  searchParams: Promise<{ leadId?: string }>;
}) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const { leadId } = await searchParams;

  const leads = await prisma.lead.findMany({
    where: { tenantId: user.tenantId },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true },
  });

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-zinc-900 dark:text-zinc-50">Neues Angebot</h1>
      <QuoteForm action={createQuote} leads={leads} fixedLeadId={leadId} />
    </div>
  );
}
