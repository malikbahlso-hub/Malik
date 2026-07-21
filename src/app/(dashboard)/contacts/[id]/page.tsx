import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { ContactForm } from "../contact-form";
import { updateContact, deleteContact } from "../actions";
import { PortalAccessForm } from "../portal-access-form";
import { PortalAccessToggle } from "../portal-access-toggle";
import { DeleteButton } from "@/components/ui/delete-button";
import { leadStageLabels } from "@/lib/labels";

export default async function ContactDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const [contact, companies] = await Promise.all([
    prisma.contact.findFirst({
      where: { id, tenantId: user.tenantId },
      include: { leads: { orderBy: { createdAt: "desc" } }, portalUser: true },
    }),
    prisma.company.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!contact) notFound();

  const boundUpdate = updateContact.bind(null, contact.id);
  const boundDelete = deleteContact.bind(null, contact.id);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          {contact.firstName} {contact.lastName}
        </h1>
        <DeleteButton action={boundDelete} confirmText="Kontakt wirklich löschen?" />
      </div>

      <ContactForm
        action={boundUpdate}
        companies={companies}
        defaultValues={{
          firstName: contact.firstName,
          lastName: contact.lastName,
          email: contact.email ?? "",
          phone: contact.phone ?? "",
          position: contact.position ?? "",
          companyId: contact.companyId ?? "",
          notes: contact.notes ?? "",
        }}
      />

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Leads
        </h2>
        {contact.leads.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Keine Leads verknüpft.</p>
        ) : (
          <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
            {contact.leads.map((lead) => (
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

      {user.role === "GESCHAEFTSFUEHRER" && (
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Kunden-Portal-Zugang
          </h2>
          {contact.portalUser ? (
            <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-950">
              <div>
                <div className="font-medium text-zinc-900 dark:text-zinc-100">
                  {contact.portalUser.email}
                </div>
                <div
                  className={
                    contact.portalUser.isActive
                      ? "text-green-600 dark:text-green-400"
                      : "text-zinc-400"
                  }
                >
                  {contact.portalUser.isActive ? "Aktiv" : "Deaktiviert"}
                </div>
              </div>
              <PortalAccessToggle
                userId={contact.portalUser.id}
                contactId={contact.id}
                isActive={contact.portalUser.isActive}
              />
            </div>
          ) : (
            <PortalAccessForm contactId={contact.id} defaultEmail={contact.email ?? ""} />
          )}
        </div>
      )}
    </div>
  );
}
