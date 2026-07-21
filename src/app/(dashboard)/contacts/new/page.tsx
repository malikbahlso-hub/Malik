import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { ContactForm } from "../contact-form";
import { createContact } from "../actions";

export default async function NewContactPage() {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const companies = await prisma.company.findMany({
    where: { tenantId: user.tenantId },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-zinc-900 dark:text-zinc-50">Neuer Kontakt</h1>
      <ContactForm action={createContact} companies={companies} />
    </div>
  );
}
