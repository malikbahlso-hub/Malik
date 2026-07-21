import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { Role } from "@/generated/prisma/enums";

export default async function Home() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  redirect(user.role === Role.KUNDE ? "/portal" : "/dashboard");
}
