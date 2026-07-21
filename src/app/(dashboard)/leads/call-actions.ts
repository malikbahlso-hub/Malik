"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role, CallDirection, CallOutcome } from "@/generated/prisma/enums";
import { callOutcomeLabels } from "@/lib/labels";

/**
 * Manuelles Call-Logging. Für eine echte Telefonie-Integration (z.B. Twilio)
 * würde ein Webhook-Endpoint (z.B. /api/webhooks/twilio) eingehende Call-Events
 * automatisch in CallLog schreiben und dabei externalProvider/externalCallSid
 * befüllen - die Felder dafür existieren bereits im Schema.
 */
export async function logCall(leadId: string, formData: FormData) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const direction = formData.get("direction") as CallDirection;
  const outcome = formData.get("outcome") as CallOutcome;
  const durationRaw = String(formData.get("durationSec") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!direction || !outcome) return;

  const lead = await prisma.lead.findFirst({ where: { id: leadId, tenantId: user.tenantId } });
  if (!lead) return;

  const durationSec = durationRaw ? Number(durationRaw) : null;

  await prisma.$transaction([
    prisma.callLog.create({
      data: {
        tenantId: user.tenantId,
        leadId,
        contactId: lead.contactId,
        userId: user.id,
        direction,
        outcome,
        durationSec: durationSec && Number.isFinite(durationSec) ? Math.round(durationSec) : null,
        notes: notes || null,
      },
    }),
    prisma.lead.update({
      where: { id: leadId },
      data: { lastContactedAt: new Date() },
    }),
    prisma.activity.create({
      data: {
        tenantId: user.tenantId,
        leadId,
        userId: user.id,
        type: "ANRUF",
        message: `Anruf protokolliert: ${callOutcomeLabels[outcome]}${notes ? ` – ${notes}` : ""}`,
      },
    }),
  ]);

  revalidatePath(`/leads/${leadId}`);
  revalidatePath("/tasks");
}
