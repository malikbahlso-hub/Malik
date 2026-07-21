import { z } from "zod";
import { Role } from "@/generated/prisma/enums";

export const inviteTeamMemberSchema = z.object({
  name: z.string().trim().min(2, "Name muss mindestens 2 Zeichen haben"),
  email: z.string().trim().min(1, "E-Mail wird benötigt").email("Ungültige E-Mail-Adresse"),
  password: z.string().min(8, "Passwort muss mindestens 8 Zeichen haben"),
  role: z.enum([Role.GESCHAEFTSFUEHRER, Role.PARTNER]),
});
