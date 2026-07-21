import { z } from "zod";
import { AutomationTrigger, LeadStage } from "@/generated/prisma/enums";

export const automationRuleSchema = z
  .object({
    name: z.string().trim().min(1, "Name wird benötigt"),
    trigger: z.enum(AutomationTrigger),
    thresholdDays: z.string().trim().optional().or(z.literal("")),
    stage: z.enum(LeadStage).optional().or(z.literal("")),
    taskTitleTemplate: z.string().trim().min(1, "Aufgaben-Titel wird benötigt"),
    taskDueInDays: z.string().trim().min(1, "Fälligkeit wird benötigt"),
  })
  .refine(
    (data) => data.trigger !== AutomationTrigger.LEAD_INAKTIV || Boolean(data.thresholdDays),
    { message: "Anzahl Tage wird für diesen Auslöser benötigt", path: ["thresholdDays"] },
  )
  .refine(
    (data) => data.trigger !== AutomationTrigger.LEAD_STAGE_GEAENDERT || Boolean(data.stage),
    { message: "Stage wird für diesen Auslöser benötigt", path: ["stage"] },
  );
