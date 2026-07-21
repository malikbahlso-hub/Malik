import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().min(1, "E-Mail wird benötigt").email("Ungültige E-Mail-Adresse"),
  password: z.string().min(1, "Passwort wird benötigt"),
});

export const registerSchema = z.object({
  companyName: z.string().trim().min(2, "Firmenname muss mindestens 2 Zeichen haben"),
  name: z.string().trim().min(2, "Name muss mindestens 2 Zeichen haben"),
  email: z.string().trim().min(1, "E-Mail wird benötigt").email("Ungültige E-Mail-Adresse"),
  password: z.string().min(8, "Passwort muss mindestens 8 Zeichen haben"),
});
