"use client";

import { useTransition } from "react";
import { setTaskStatus } from "./actions";
import { TaskStatus } from "@/generated/prisma/enums";

export function StatusCheckbox({ taskId, status }: { taskId: string; status: TaskStatus }) {
  const [isPending, startTransition] = useTransition();
  const done = status === TaskStatus.ERLEDIGT;

  return (
    <input
      type="checkbox"
      checked={done}
      disabled={isPending}
      onChange={() => {
        startTransition(() => setTaskStatus(taskId, done ? TaskStatus.OFFEN : TaskStatus.ERLEDIGT));
      }}
      className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-700"
    />
  );
}
