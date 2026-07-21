import { z } from "zod";
import { LeadSource } from "@/generated/prisma/enums";

export const leadSchema = z.object({
  title: z.string().trim().min(1, "Titel wird benötigt"),
  source: z.enum(LeadSource),
  value: z.string().trim().optional().or(z.literal("")),
  companyId: z.string().trim().optional().or(z.literal("")),
  contactId: z.string().trim().optional().or(z.literal("")),
  ownerId: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().optional().or(z.literal("")),
});
