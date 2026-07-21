import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { TaskForm } from "../task-form";
import { updateTask, deleteTask } from "../actions";
import { DeleteButton } from "@/components/ui/delete-button";
import { toDatetimeLocalValue } from "@/lib/format";

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const [task, leads, contacts, assignees] = await Promise.all([
    prisma.task.findFirst({ where: { id, tenantId: user.tenantId } }),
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

  if (!task) notFound();

  const boundUpdate = updateTask.bind(null, task.id);
  const boundDelete = deleteTask.bind(null, task.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">{task.title}</h1>
        <DeleteButton action={boundDelete} confirmText="Aufgabe wirklich löschen?" />
      </div>
      <TaskForm
        action={boundUpdate}
        leads={leads}
        contacts={contacts}
        assignees={assignees}
        showStatus
        defaultValues={{
          title: task.title,
          description: task.description ?? "",
          dueAt: toDatetimeLocalValue(task.dueAt),
          status: task.status,
          leadId: task.leadId ?? "",
          contactId: task.contactId ?? "",
          assigneeId: task.assigneeId ?? "",
        }}
      />
    </div>
  );
}
