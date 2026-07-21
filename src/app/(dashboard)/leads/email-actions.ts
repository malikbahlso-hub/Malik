"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role, EmailDirection } from "@/generated/prisma/enums";

/**
 * Manuelles Protokollieren einer E-Mail, solange kein Postfach verbunden ist
 * (siehe /settings/email). Sobald ein Google-/Microsoft-Konto verbunden ist,
 * würde ein Sync-Job (Cron/Webhook) EmailMessage-Einträge automatisch anlegen.
 */
export async function logEmail(leadId: string, formData: FormData) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const direction = formData.get("direction") as EmailDirection;
  const subject = String(formData.get("subject") ?? "").trim();
  const bodyPreview = String(formData.get("bodyPreview") ?? "").trim();

  if (!direction || !subject) return;

  const lead = await prisma.lead.findFirst({ where: { id: leadId, tenantId: user.tenantId } });
  if (!lead) return;

  await prisma.$transaction([
    prisma.emailMessage.create({
      data: {
        tenantId: user.tenantId,
        leadId,
        contactId: lead.contactId,
        direction,
        subject,
        bodyPreview: bodyPreview || null,
      },
    }),
    prisma.activity.create({
      data: {
        tenantId: user.tenantId,
        leadId,
        userId: user.id,
        type: "EMAIL",
        message: `E-Mail protokolliert: ${subject}`,
      },
    }),
  ]);

  revalidatePath(`/leads/${leadId}`);
}
