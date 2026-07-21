import { logoutAction } from "@/app/(auth)/actions";

export function Topbar({
  userName,
  tenantName,
  roleLabel,
}: {
  userName: string;
  tenantName: string;
  roleLabel: string;
}) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-zinc-200 bg-white px-6 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="text-sm text-zinc-500 dark:text-zinc-400">{tenantName}</div>
      <div className="flex items-center gap-4">
        <div className="text-right text-sm">
          <div className="font-medium text-zinc-900 dark:text-zinc-100">{userName}</div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">{roleLabel}</div>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Abmelden
          </button>
        </form>
      </div>
    </header>
  );
}
