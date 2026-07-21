import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { InviteForm } from "./invite-form";
import { ActiveToggle } from "./active-toggle";
import { roleLabels } from "@/lib/labels";

export default async function TeamSettingsPage() {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER]);

  const members = await prisma.user.findMany({
    where: { tenantId: user.tenantId, role: { in: [Role.GESCHAEFTSFUEHRER, Role.PARTNER] } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Team</h1>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">E-Mail</th>
              <th className="px-4 py-3">Rolle</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {members.map((member) => (
              <tr key={member.id}>
                <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                  {member.name}
                </td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{member.email}</td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                  {roleLabels[member.role]}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      member.isActive
                        ? "text-green-600 dark:text-green-400"
                        : "text-zinc-400 dark:text-zinc-500"
                    }
                  >
                    {member.isActive ? "Aktiv" : "Deaktiviert"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <ActiveToggle
                    userId={member.id}
                    isActive={member.isActive}
                    disabled={member.id === user.id}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Neues Teammitglied
        </h2>
        <InviteForm />
      </div>
    </div>
  );
}
