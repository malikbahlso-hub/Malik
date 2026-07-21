import { z } from "zod";

export const contactSchema = z.object({
  firstName: z.string().trim().min(1, "Vorname wird benötigt"),
  lastName: z.string().trim().min(1, "Nachname wird benötigt"),
  email: z.string().trim().email("Ungültige E-Mail-Adresse").optional().or(z.literal("")),
  phone: z.string().trim().optional().or(z.literal("")),
  position: z.string().trim().optional().or(z.literal("")),
  companyId: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().optional().or(z.literal("")),
});
