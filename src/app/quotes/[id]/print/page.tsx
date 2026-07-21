import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { quoteStatusLabels } from "@/lib/labels";
import { calculateQuoteTotal } from "@/lib/quote-total";
import { PrintButton } from "./print-button";

export default async function QuotePrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER, Role.KUNDE]);

  const quote = await prisma.quote.findFirst({
    where:
      user.role === Role.KUNDE
        ? { id, tenantId: user.tenantId, lead: { contactId: user.customerContactId } }
        : { id, tenantId: user.tenantId },
    include: {
      lead: { include: { company: true, contact: true } },
      items: { orderBy: { position: "asc" } },
    },
  });

  if (!quote) notFound();

  const total = calculateQuoteTotal(quote.items);

  return (
    <div className="mx-auto max-w-2xl bg-white p-10 text-zinc-900">
      <div className="mb-8 flex items-center justify-between print:hidden">
        <span className="text-sm text-zinc-500">Angebot {quote.quoteNumber}</span>
        <PrintButton />
      </div>

      <div className="mb-8 flex items-start justify-between">
        <div>
          <div className="text-lg font-semibold">{user.tenant.name}</div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold">Angebot</div>
          <div className="text-sm text-zinc-500">{quote.quoteNumber}</div>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-8 text-sm">
        <div>
          <div className="mb-1 font-semibold text-zinc-500">Kunde</div>
          {quote.lead.company && <div>{quote.lead.company.name}</div>}
          {quote.lead.contact && (
            <div>
              {quote.lead.contact.firstName} {quote.lead.contact.lastName}
            </div>
          )}
          {!quote.lead.company && !quote.lead.contact && <div>{quote.lead.title}</div>}
        </div>
        <div className="text-right">
          <div className="mb-1 font-semibold text-zinc-500">Details</div>
          <div>Status: {quoteStatusLabels[quote.status]}</div>
          {quote.validUntil && (
            <div>Gültig bis: {quote.validUntil.toLocaleDateString("de-DE")}</div>
          )}
          <div>Erstellt: {quote.createdAt.toLocaleDateString("de-DE")}</div>
        </div>
      </div>

      <table className="mb-8 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-zinc-300 text-left">
            <th className="py-2">Beschreibung</th>
            <th className="py-2 text-right">Menge</th>
            <th className="py-2 text-right">Einzelpreis</th>
            <th className="py-2 text-right">Summe</th>
          </tr>
        </thead>
        <tbody>
          {quote.items.map((item) => (
            <tr key={item.id} className="border-b border-zinc-100">
              <td className="py-2">{item.description}</td>
              <td className="py-2 text-right">{item.quantity.toString()}</td>
              <td className="py-2 text-right">
                {Number(item.unitPrice.toString()).toLocaleString("de-DE", {
                  minimumFractionDigits: 2,
                })}{" "}
                €
              </td>
              <td className="py-2 text-right">
                {(Number(item.quantity.toString()) * Number(item.unitPrice.toString())).toLocaleString(
                  "de-DE",
                  { minimumFractionDigits: 2 },
                )}{" "}
                €
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end">
        <div className="w-64 text-right">
          <div className="flex justify-between border-t border-zinc-300 pt-2 text-base font-semibold">
            <span>Gesamt</span>
            <span>
              {total.toLocaleString("de-DE", { minimumFractionDigits: 2 })} {quote.currency}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
