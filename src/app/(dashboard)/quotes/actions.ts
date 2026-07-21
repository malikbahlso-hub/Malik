"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole, requireUser } from "@/lib/auth";
import { Role, QuoteStatus } from "@/generated/prisma/enums";
import { quoteSchema, parseQuoteItems } from "@/lib/validation/quote";
import type { ActionState } from "@/app/(auth)/actions";

function toNumber(value: string) {
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function createQuote(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const parsed = quoteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const items = parseQuoteItems(parsed.data.itemsJson);
  if (!items) {
    return { error: "Positionen sind ungültig" };
  }

  const lead = await prisma.lead.findFirst({
    where: { id: parsed.data.leadId, tenantId: user.tenantId },
  });
  if (!lead) {
    return { error: "Lead nicht gefunden" };
  }

  const quoteCount = await prisma.quote.count({ where: { tenantId: user.tenantId } });
  const quoteNumber = `ANG-${String(quoteCount + 1).padStart(4, "0")}`;

  const quote = await prisma.$transaction(async (tx) => {
    const created = await tx.quote.create({
      data: {
        tenantId: user.tenantId,
        leadId: lead.id,
        quoteNumber,
        validUntil: parsed.data.validUntil ? new Date(parsed.data.validUntil) : null,
        createdById: user.id,
        items: {
          create: items.map((item, index) => ({
            description: item.description,
            quantity: toNumber(item.quantity),
            unitPrice: toNumber(item.unitPrice),
            position: index,
          })),
        },
      },
    });

    await tx.activity.create({
      data: {
        tenantId: user.tenantId,
        leadId: lead.id,
        userId: user.id,
        type: "ANGEBOT",
        message: `Angebot ${created.quoteNumber} erstellt`,
      },
    });

    return created;
  });

  revalidatePath("/quotes");
  revalidatePath(`/leads/${lead.id}`);
  redirect(`/quotes/${quote.id}`);
}

export async function updateQuote(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const parsed = quoteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const items = parseQuoteItems(parsed.data.itemsJson);
  if (!items) {
    return { error: "Positionen sind ungültig" };
  }

  const quote = await prisma.quote.findFirst({ where: { id, tenantId: user.tenantId } });
  if (!quote) return { error: "Angebot nicht gefunden" };

  await prisma.$transaction([
    prisma.quoteItem.deleteMany({ where: { quoteId: id } }),
    prisma.quote.update({
      where: { id },
      data: {
        validUntil: parsed.data.validUntil ? new Date(parsed.data.validUntil) : null,
        items: {
          create: items.map((item, index) => ({
            description: item.description,
            quantity: toNumber(item.quantity),
            unitPrice: toNumber(item.unitPrice),
            position: index,
          })),
        },
      },
    }),
  ]);

  revalidatePath("/quotes");
  revalidatePath(`/quotes/${id}`);
  return null;
}

export async function deleteQuote(id: string) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  await prisma.quote.deleteMany({ where: { id, tenantId: user.tenantId } });
  revalidatePath("/quotes");
  redirect("/quotes");
}

export async function setQuoteStatus(id: string, status: QuoteStatus) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const quote = await prisma.quote.findFirst({ where: { id, tenantId: user.tenantId } });
  if (!quote) return;

  const isDecision = status === QuoteStatus.ANGENOMMEN || status === QuoteStatus.ABGELEHNT;

  await prisma.$transaction([
    prisma.quote.update({
      where: { id },
      data: {
        status,
        sentAt: status === QuoteStatus.VERSENDET ? new Date() : quote.sentAt,
        decidedAt: isDecision ? new Date() : quote.decidedAt,
      },
    }),
    prisma.activity.create({
      data: {
        tenantId: user.tenantId,
        leadId: quote.leadId,
        userId: user.id,
        type: "ANGEBOT",
        message: `Angebot ${quote.quoteNumber} Status: ${status}`,
      },
    }),
  ]);

  revalidatePath("/quotes");
  revalidatePath(`/quotes/${id}`);
  revalidatePath(`/leads/${quote.leadId}`);
}

/** Kunden-Portal: Kunde nimmt ein eigenes Angebot an oder lehnt es ab. */
export async function respondToQuoteAsCustomer(
  id: string,
  decision: typeof QuoteStatus.ANGENOMMEN | typeof QuoteStatus.ABGELEHNT,
) {
  const user = await requireUser();
  if (user.role !== Role.KUNDE || !user.customerContactId) return;

  const quote = await prisma.quote.findFirst({
    where: { id, tenantId: user.tenantId, lead: { contactId: user.customerContactId } },
  });
  if (!quote) return;

  await prisma.$transaction([
    prisma.quote.update({
      where: { id },
      data: { status: decision, decidedAt: new Date() },
    }),
    prisma.activity.create({
      data: {
        tenantId: user.tenantId,
        leadId: quote.leadId,
        type: "ANGEBOT",
        message: `Angebot ${quote.quoteNumber} vom Kunden ${
          decision === QuoteStatus.ANGENOMMEN ? "angenommen" : "abgelehnt"
        }`,
      },
    }),
  ]);

  revalidatePath(`/portal/leads/${quote.leadId}`);
  revalidatePath(`/leads/${quote.leadId}`);
  revalidatePath(`/quotes/${id}`);
}
