import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Role, TaskStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { StatusCheckbox } from "./status-checkbox";

export default async function TasksPage() {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const tasks = await prisma.task.findMany({
    where: { tenantId: user.tenantId },
    orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }],
    include: { lead: true, contact: true, assignee: true },
  });

  // Server Component: computed once per request, not a client re-render concern.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          Aufgaben &amp; Wiedervorlagen
        </h1>
        <Link
          href="/tasks/new"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Neue Aufgabe
        </Link>
      </div>

      {tasks.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Keine Aufgaben vorhanden.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3"></th>
                <th className="px-4 py-3">Titel</th>
                <th className="px-4 py-3">Fällig</th>
                <th className="px-4 py-3">Lead / Kontakt</th>
                <th className="px-4 py-3">Zugewiesen an</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {tasks.map((task) => {
                const overdue =
                  task.dueAt && task.dueAt.getTime() < now && task.status !== TaskStatus.ERLEDIGT;
                return (
                  <tr key={task.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900">
                    <td className="px-4 py-3">
                      <StatusCheckbox taskId={task.id} status={task.status} />
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/tasks/${task.id}`}
                        className={`font-medium hover:underline ${
                          task.status === TaskStatus.ERLEDIGT
                            ? "text-zinc-400 line-through dark:text-zinc-600"
                            : "text-zinc-900 dark:text-zinc-100"
                        }`}
                      >
                        {task.title}
                      </Link>
                    </td>
                    <td className={`px-4 py-3 ${overdue ? "font-medium text-red-600 dark:text-red-400" : "text-zinc-600 dark:text-zinc-400"}`}>
                      {task.dueAt ? task.dueAt.toLocaleString("de-DE") : "—"}
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {task.lead ? (
                        <Link href={`/leads/${task.lead.id}`} className="hover:underline">
                          {task.lead.title}
                        </Link>
                      ) : task.contact ? (
                        `${task.contact.firstName} ${task.contact.lastName}`
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {task.assignee?.name ?? "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
