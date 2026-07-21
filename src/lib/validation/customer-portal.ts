import { z } from "zod";

export const createPortalAccessSchema = z.object({
  email: z.string().trim().min(1, "E-Mail wird benötigt").email("Ungültige E-Mail-Adresse"),
  password: z.string().min(8, "Passwort muss mindestens 8 Zeichen haben"),
});
