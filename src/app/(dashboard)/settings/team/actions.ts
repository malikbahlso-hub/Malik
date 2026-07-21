"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { hashPassword } from "@/lib/password";
import { inviteTeamMemberSchema } from "@/lib/validation/team";
import type { ActionState } from "@/app/(auth)/actions";

export async function inviteTeamMember(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER]);
  const parsed = inviteTeamMemberSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const { name, email, password, role } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Für diese E-Mail-Adresse existiert bereits ein Konto" };
  }

  const passwordHash = await hashPassword(password);

  await prisma.user.create({
    data: { tenantId: user.tenantId, name, email, passwordHash, role },
  });

  revalidatePath("/settings/team");
  return null;
}

export async function setTeamMemberActive(id: string, isActive: boolean) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER]);
  if (id === user.id) return;
  await prisma.user.updateMany({
    where: { id, tenantId: user.tenantId },
    data: { isActive },
  });
  revalidatePath("/settings/team");
}
