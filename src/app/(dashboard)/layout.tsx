import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { roleLabels } from "@/lib/labels";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  return (
    <div className="flex h-screen">
      <Sidebar role={user.role} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar
          userName={user.name}
          tenantName={user.tenant.name}
          roleLabel={roleLabels[user.role]}
        />
        <main className="flex-1 overflow-y-auto bg-zinc-50 p-6 dark:bg-zinc-900">{children}</main>
      </div>
    </div>
  );
}
