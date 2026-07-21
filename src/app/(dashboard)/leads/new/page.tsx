import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { LeadForm } from "../lead-form";
import { createLead } from "../actions";

export default async function NewLeadPage() {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const [companies, contacts, owners] = await Promise.all([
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

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-zinc-900 dark:text-zinc-50">Neuer Lead</h1>
      <LeadForm action={createLead} companies={companies} contacts={contacts} owners={owners} />
    </div>
  );
}
