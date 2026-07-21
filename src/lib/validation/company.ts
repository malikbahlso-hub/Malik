import { z } from "zod";

export const companySchema = z.object({
  name: z.string().trim().min(1, "Firmenname wird benötigt"),
  website: z.string().trim().optional().or(z.literal("")),
  industry: z.string().trim().optional().or(z.literal("")),
  phone: z.string().trim().optional().or(z.literal("")),
  address: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().optional().or(z.literal("")),
});
