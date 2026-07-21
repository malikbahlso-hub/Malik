"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { companySchema } from "@/lib/validation/company";
import type { ActionState } from "@/app/(auth)/actions";

export async function createCompany(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const parsed = companySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const company = await prisma.company.create({
    data: { tenantId: user.tenantId, ...parsed.data },
  });

  revalidatePath("/companies");
  redirect(`/companies/${company.id}`);
}

export async function updateCompany(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  const parsed = companySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  await prisma.company.updateMany({
    where: { id, tenantId: user.tenantId },
    data: parsed.data,
  });

  revalidatePath("/companies");
  revalidatePath(`/companies/${id}`);
  return null;
}

export async function deleteCompany(id: string) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);
  await prisma.company.deleteMany({ where: { id, tenantId: user.tenantId } });
  revalidatePath("/companies");
  redirect("/companies");
}
