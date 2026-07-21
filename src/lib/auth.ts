import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { Role } from "@/generated/prisma/enums";

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Erzwingt eine der erlaubten Rollen, sonst Redirect in den passenden Bereich. */
export async function requireRole(roles: Role[]) {
  const user = await requireUser();
  if (!roles.includes(user.role)) {
    redirect(user.role === Role.KUNDE ? "/portal" : "/dashboard");
  }
  return user;
}
