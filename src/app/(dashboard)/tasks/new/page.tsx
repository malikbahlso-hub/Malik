import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { TaskForm } from "../task-form";
import { createTask } from "../actions";

export default async function NewTaskPage() {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const [leads, contacts, assignees] = await Promise.all([
    prisma.lead.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true },
    }),
    prisma.contact.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { lastName: "asc" },
      select: { id: true, firstName: true, lastName: true },
    }),
    prisma.user.findMany({
      where: { tenantId: user.tenantId, role: { in: [Role.GESCHAEFTSFUEHRER, Role.PARTNER] } },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-zinc-900 dark:text-zinc-50">Neue Aufgabe</h1>
      <TaskForm action={createTask} leads={leads} contacts={contacts} assignees={assignees} />
    </div>
  );
}
