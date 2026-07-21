"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role, LeadStage } from "@/generated/prisma/enums";
import { leadSchema } from "@/lib/validation/lead";
import { runStageChangeAutomations } from "@/lib/automations";
import type { ActionState } from "@/app/(auth)/actions";

const CLOSED_STAGES: LeadStage[] = [LeadStage.KUNDENBETREUUNG, LeadStage.VERLOREN];

function parseValue(value: string) {
  if (!value) return null;
  const normalized = value.replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function createLead(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const parsed = leadSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const { title, source, value, companyId, contactId, ownerId, notes } = parsed.data;

  const lead = await prisma.lead.create({
    data: {
      tenantId: user.tenantId,
      title,
      source,
      value: parseValue(value ?? ""),
      companyId: companyId || null,
      contactId: contactId || null,
      ownerId: ownerId || null,
      notes: notes || null,
    },
  });

  await prisma.activity.create({
    data: {
      tenantId: user.tenantId,
      leadId: lead.id,
      userId: user.id,
      type: "LEAD_ERSTELLT",
      message: `Lead "${lead.title}" wurde angelegt`,
    },
  });

  revalidatePath("/leads");
  redirect(`/leads/${lead.id}`);
}

export async function updateLead(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const parsed = leadSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const { title, source, value, companyId, contactId, ownerId, notes } = parsed.data;

  await prisma.lead.updateMany({
    where: { id, tenantId: user.tenantId },
    data: {
      title,
      source,
      value: parseValue(value ?? ""),
      companyId: companyId || null,
      contactId: contactId || null,
      ownerId: ownerId || null,
      notes: notes || null,
    },
  });

  revalidatePath("/leads");
  revalidatePath(`/leads/${id}`);
  return null;
}

export async function deleteLead(id: string) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  await prisma.lead.deleteMany({ where: { id, tenantId: user.tenantId } });
  revalidatePath("/leads");
  redirect("/leads");
}

export async function updateLeadStage(leadId: string, toStage: LeadStage) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const lead = await prisma.lead.findFirst({ where: { id: leadId, tenantId: user.tenantId } });
  if (!lead || lead.stage === toStage) return;

  await prisma.$transaction([
    prisma.lead.update({
      where: { id: leadId },
      data: {
        stage: toStage,
        lastContactedAt: new Date(),
        closedAt: CLOSED_STAGES.includes(toStage) ? new Date() : null,
      },
    }),
    prisma.leadStageHistory.create({
      data: { leadId, fromStage: lead.stage, toStage },
    }),
    prisma.activity.create({
      data: {
        tenantId: user.tenantId,
        leadId,
        userId: user.id,
        type: "STAGE_GEAENDERT",
        message: `Stage geändert: ${lead.stage} → ${toStage}`,
      },
    }),
  ]);

  await runStageChangeAutomations(user.tenantId, leadId, toStage);

  revalidatePath("/leads");
  revalidatePath(`/leads/${leadId}`);
  revalidatePath("/tasks");
}

export async function addLeadNote(leadId: string, formData: FormData) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const note = String(formData.get("note") ?? "").trim();
  if (!note) return;

  const lead = await prisma.lead.findFirst({ where: { id: leadId, tenantId: user.tenantId } });
  if (!lead) return;

  await prisma.activity.create({
    data: {
      tenantId: user.tenantId,
      leadId,
      userId: user.id,
      type: "NOTIZ",
      message: note,
    },
  });

  revalidatePath(`/leads/${leadId}`);
}

export async function markLeadLost(leadId: string, formData: FormData) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const reason = String(formData.get("lostReason") ?? "").trim();

  const lead = await prisma.lead.findFirst({ where: { id: leadId, tenantId: user.tenantId } });
  if (!lead) return;

  await prisma.$transaction([
    prisma.lead.update({
      where: { id: leadId },
      data: { stage: LeadStage.VERLOREN, lostReason: reason || null, closedAt: new Date() },
    }),
    prisma.leadStageHistory.create({
      data: { leadId, fromStage: lead.stage, toStage: LeadStage.VERLOREN },
    }),
    prisma.activity.create({
      data: {
        tenantId: user.tenantId,
        leadId,
        userId: user.id,
        type: "STAGE_GEAENDERT",
        message: `Als verloren markiert${reason ? `: ${reason}` : ""}`,
      },
    }),
  ]);

  revalidatePath("/leads");
  revalidatePath(`/leads/${leadId}`);
}
