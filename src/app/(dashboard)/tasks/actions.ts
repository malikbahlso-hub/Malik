"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role, TaskStatus } from "@/generated/prisma/enums";
import { taskSchema } from "@/lib/validation/task";
import type { ActionState } from "@/app/(auth)/actions";

export async function createTask(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const parsed = taskSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const { title, description, dueAt, leadId, contactId, assigneeId } = parsed.data;

  const task = await prisma.task.create({
    data: {
      tenantId: user.tenantId,
      title,
      description: description || null,
      dueAt: dueAt ? new Date(dueAt) : null,
      leadId: leadId || null,
      contactId: contactId || null,
      assigneeId: assigneeId || null,
      createdById: user.id,
    },
  });

  if (task.leadId) {
    await prisma.activity.create({
      data: {
        tenantId: user.tenantId,
        leadId: task.leadId,
        userId: user.id,
        type: "AUFGABE",
        message: `Aufgabe angelegt: ${task.title}`,
      },
    });
  }

  revalidatePath("/tasks");
  if (task.leadId) revalidatePath(`/leads/${task.leadId}`);
  redirect("/tasks");
}

export async function updateTask(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const parsed = taskSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const { title, description, dueAt, status, leadId, contactId, assigneeId } = parsed.data;

  await prisma.task.updateMany({
    where: { id, tenantId: user.tenantId },
    data: {
      title,
      description: description || null,
      dueAt: dueAt ? new Date(dueAt) : null,
      status: status ?? undefined,
      leadId: leadId || null,
      contactId: contactId || null,
      assigneeId: assigneeId || null,
      completedAt: status === TaskStatus.ERLEDIGT ? new Date() : null,
    },
  });

  revalidatePath("/tasks");
  revalidatePath(`/tasks/${id}`);
  return null;
}

export async function deleteTask(id: string) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  await prisma.task.deleteMany({ where: { id, tenantId: user.tenantId } });
  revalidatePath("/tasks");
  redirect("/tasks");
}

export async function setTaskStatus(id: string, status: TaskStatus) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  await prisma.task.updateMany({
    where: { id, tenantId: user.tenantId },
    data: { status, completedAt: status === TaskStatus.ERLEDIGT ? new Date() : null },
  });
  revalidatePath("/tasks");
}

export async function quickCreateLeadTask(leadId: string, formData: FormData) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const title = String(formData.get("title") ?? "").trim();
  const dueAtRaw = String(formData.get("dueAt") ?? "").trim();
  if (!title) return;

  const lead = await prisma.lead.findFirst({ where: { id: leadId, tenantId: user.tenantId } });
  if (!lead) return;

  await prisma.task.create({
    data: {
      tenantId: user.tenantId,
      title,
      dueAt: dueAtRaw ? new Date(dueAtRaw) : null,
      leadId,
      assigneeId: user.id,
      createdById: user.id,
    },
  });

  await prisma.activity.create({
    data: {
      tenantId: user.tenantId,
      leadId,
      userId: user.id,
      type: "AUFGABE",
      message: `Aufgabe angelegt: ${title}`,
    },
  });

  revalidatePath(`/leads/${leadId}`);
  revalidatePath("/tasks");
}
