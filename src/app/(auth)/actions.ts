"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession } from "@/lib/session";
import { slugify } from "@/lib/slug";
import { loginSchema, registerSchema } from "@/lib/validation/auth";
import { Role } from "@/generated/prisma/enums";

export type ActionState = {
  error?: string;
} | null;

export async function loginAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    return { error: "E-Mail oder Passwort ist falsch" };
  }

  const validPassword = await verifyPassword(password, user.passwordHash);
  if (!validPassword) {
    return { error: "E-Mail oder Passwort ist falsch" };
  }

  const userAgent = (await headers()).get("user-agent");
  await createSession(user.id, userAgent);

  redirect(user.role === Role.KUNDE ? "/portal" : "/dashboard");
}

export async function registerAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    companyName: formData.get("companyName"),
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }

  const { companyName, name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Für diese E-Mail-Adresse existiert bereits ein Konto" };
  }

  const baseSlug = slugify(companyName) || "unternehmen";
  let slug = baseSlug;
  let attempt = 0;
  while (await prisma.tenant.findUnique({ where: { slug } })) {
    attempt += 1;
    slug = `${baseSlug}-${attempt + 1}`;
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.create({
      data: { name: companyName, slug },
    });

    return tx.user.create({
      data: {
        tenantId: tenant.id,
        email,
        name,
        passwordHash,
        role: Role.GESCHAEFTSFUEHRER,
      },
    });
  });

  const userAgent = (await headers()).get("user-agent");
  await createSession(user.id, userAgent);

  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
