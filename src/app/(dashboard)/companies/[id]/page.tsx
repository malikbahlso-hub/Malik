import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { CompanyForm } from "../company-form";
import { updateCompany, deleteCompany } from "../actions";
import { DeleteButton } from "@/components/ui/delete-button";
import { leadStageLabels } from "@/lib/labels";

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const company = await prisma.company.findFirst({
    where: { id, tenantId: user.tenantId },
    include: {
      contacts: { orderBy: { lastName: "asc" } },
      leads: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!company) notFound();

  const boundUpdate = updateCompany.bind(null, company.id);
  const boundDelete = deleteCompany.bind(null, company.id);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">{company.name}</h1>
        <DeleteButton action={boundDelete} confirmText="Firma inkl. Verknüpfungen wirklich löschen?" />
      </div>

      <CompanyForm
        action={boundUpdate}
        defaultValues={{
          name: company.name,
          website: company.website ?? "",
          industry: company.industry ?? "",
          phone: company.phone ?? "",
          address: company.address ?? "",
          notes: company.notes ?? "",
        }}
      />

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Kontakte
        </h2>
        {company.contacts.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Keine Kontakte hinterlegt.</p>
        ) : (
          <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
            {company.contacts.map((contact) => (
              <li key={contact.id} className="px-4 py-3 text-sm">
                <Link href={`/contacts/${contact.id}`} className="font-medium hover:underline">
                  {contact.firstName} {contact.lastName}
                </Link>
                {contact.position && (
                  <span className="text-zinc-500 dark:text-zinc-400"> · {contact.position}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Leads
        </h2>
        {company.leads.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Keine Leads verknüpft.</p>
        ) : (
          <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
            {company.leads.map((lead) => (
              <li key={lead.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <Link href={`/leads/${lead.id}`} className="font-medium hover:underline">
                  {lead.title}
                </Link>
                <span className="text-zinc-500 dark:text-zinc-400">
                  {leadStageLabels[lead.stage]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
