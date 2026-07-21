import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";

export default async function SettingsPage() {
  await requireRole([Role.GESCHAEFTSFUEHRER]);

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Einstellungen
      </h1>
      <div className="grid max-w-md gap-4">
        <Link
          href="/settings/team"
          className="rounded-lg border border-zinc-200 bg-white p-4 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
        >
          <div className="font-medium text-zinc-900 dark:text-zinc-100">Team</div>
          <div className="text-sm text-zinc-500 dark:text-zinc-400">
            Geschäftsführer &amp; Partner verwalten
          </div>
        </Link>
        <Link
          href="/settings/email"
          className="rounded-lg border border-zinc-200 bg-white p-4 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
        >
          <div className="font-medium text-zinc-900 dark:text-zinc-100">E-Mail-Integration</div>
          <div className="text-sm text-zinc-500 dark:text-zinc-400">
            Google / Microsoft Postfächer verbinden
          </div>
        </Link>
        <Link
          href="/settings/automations"
          className="rounded-lg border border-zinc-200 bg-white p-4 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
        >
          <div className="font-medium text-zinc-900 dark:text-zinc-100">Automatisierungen</div>
          <div className="text-sm text-zinc-500 dark:text-zinc-400">
            Follow-up-Regeln für inaktive Leads
          </div>
        </Link>
      </div>
    </div>
  );
}
