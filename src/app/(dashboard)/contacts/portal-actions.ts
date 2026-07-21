"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { hashPassword } from "@/lib/password";
import { createPortalAccessSchema } from "@/lib/validation/customer-portal";
import type { ActionState } from "@/app/(auth)/actions";

export async function createPortalAccess(
  contactId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER]);
  const parsed = createPortalAccessSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const contact = await prisma.contact.findFirst({
    where: { id: contactId, tenantId: user.tenantId },
  });
  if (!contact) return { error: "Kontakt nicht gefunden" };

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return { error: "Für diese E-Mail-Adresse existiert bereits ein Konto" };
  }

  const passwordHash = await hashPassword(parsed.data.password);

  await prisma.user.create({
    data: {
      tenantId: user.tenantId,
      email: parsed.data.email,
      name: `${contact.firstName} ${contact.lastName}`,
      passwordHash,
      role: Role.KUNDE,
      customerContactId: contact.id,
    },
  });

  revalidatePath(`/contacts/${contactId}`);
  return null;
}

export async function setPortalAccessActive(userId: string, isActive: boolean, contactId: string) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER]);
  await prisma.user.updateMany({
    where: { id: userId, tenantId: user.tenantId, role: Role.KUNDE },
    data: { isActive },
  });
  revalidatePath(`/contacts/${contactId}`);
}
