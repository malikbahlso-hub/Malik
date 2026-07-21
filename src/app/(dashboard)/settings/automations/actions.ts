"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role, AutomationTrigger } from "@/generated/prisma/enums";
import { automationRuleSchema } from "@/lib/validation/automation";
import { runInactivityAutomations } from "@/lib/automations";
import type { ActionState } from "@/app/(auth)/actions";

export async function createAutomationRule(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER]);
  const parsed = automationRuleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const { name, trigger, thresholdDays, stage, taskTitleTemplate, taskDueInDays } = parsed.data;

  await prisma.automationRule.create({
    data: {
      tenantId: user.tenantId,
      name,
      trigger,
      thresholdDays:
        trigger === AutomationTrigger.LEAD_INAKTIV && thresholdDays ? Number(thresholdDays) : null,
      stage: trigger === AutomationTrigger.LEAD_STAGE_GEAENDERT && stage ? stage : null,
      taskTitleTemplate,
      taskDueInDays: Number(taskDueInDays),
    },
  });

  revalidatePath("/settings/automations");
  return null;
}

export async function setAutomationRuleActive(id: string, isActive: boolean) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER]);
  await prisma.automationRule.updateMany({
    where: { id, tenantId: user.tenantId },
    data: { isActive },
  });
  revalidatePath("/settings/automations");
}

export async function deleteAutomationRule(id: string) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER]);
  await prisma.automationRule.deleteMany({ where: { id, tenantId: user.tenantId } });
  revalidatePath("/settings/automations");
}

export async function runInactivityAutomationsNow() {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER]);
  const created = await runInactivityAutomations(user.tenantId);
  revalidatePath("/settings/automations");
  revalidatePath("/tasks");
  return created;
}
