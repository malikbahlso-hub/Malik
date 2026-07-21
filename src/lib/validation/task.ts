import { z } from "zod";
import { TaskStatus } from "@/generated/prisma/enums";

export const taskSchema = z.object({
  title: z.string().trim().min(1, "Titel wird benötigt"),
  description: z.string().trim().optional().or(z.literal("")),
  dueAt: z.string().trim().optional().or(z.literal("")),
  status: z.enum(TaskStatus).optional(),
  leadId: z.string().trim().optional().or(z.literal("")),
  contactId: z.string().trim().optional().or(z.literal("")),
  assigneeId: z.string().trim().optional().or(z.literal("")),
});
