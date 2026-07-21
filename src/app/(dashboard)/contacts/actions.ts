"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { contactSchema } from "@/lib/validation/contact";
import type { ActionState } from "@/app/(auth)/actions";

export async function createContact(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const { companyId, ...rest } = parsed.data;

  const contact = await prisma.contact.create({
    data: {
      tenantId: user.tenantId,
      companyId: companyId || null,
      ...rest,
    },
  });

  revalidatePath("/contacts");
  redirect(`/contacts/${contact.id}`);
}

export async function updateContact(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const { companyId, ...rest } = parsed.data;

  await prisma.contact.updateMany({
    where: { id, tenantId: user.tenantId },
    data: { companyId: companyId || null, ...rest },
  });

  revalidatePath("/contacts");
  revalidatePath(`/contacts/${id}`);
  return null;
}

export async function deleteContact(id: string) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  await prisma.contact.deleteMany({ where: { id, tenantId: user.tenantId } });
  revalidatePath("/contacts");
  redirect("/contacts");
}
