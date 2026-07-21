import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

const ERROR_MESSAGES: Record<string, string> = {
  google_not_configured:
    "Google-Integration ist nicht konfiguriert. Setze GOOGLE_CLIENT_ID und GOOGLE_CLIENT_SECRET in den Umgebungsvariablen.",
  microsoft_not_configured:
    "Microsoft-Integration ist nicht konfiguriert. Setze MICROSOFT_CLIENT_ID und MICROSOFT_CLIENT_SECRET in den Umgebungsvariablen.",
  google_token_exchange_failed: "Der Austausch des Google-Autorisierungscodes ist fehlgeschlagen.",
  microsoft_token_exchange_failed:
    "Der Austausch des Microsoft-Autorisierungscodes ist fehlgeschlagen.",
};

export default async function EmailSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; connected?: string }>;
}) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER]);
  const params = await searchParams;

  const accounts = await prisma.emailAccount.findMany({
    where: { tenantId: user.tenantId },
    orderBy: { createdAt: "asc" },
  });

  const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID);
  const microsoftConfigured = Boolean(process.env.MICROSOFT_CLIENT_ID);

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        E-Mail-Integration
      </h1>

      {params.error && ERROR_MESSAGES[params.error] && (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          {ERROR_MESSAGES[params.error]}
        </p>
      )}
      {params.connected && (
        <p className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400">
          Konto erfolgreich verbunden.
        </p>
      )}

      <div className="rounded-lg border border-zinc-200 bg-white p-4 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
        Verbundene Postfächer synchronisieren gesendete/empfangene E-Mails automatisch mit Leads
        und Kontakten. Bis ein Konto verbunden ist, können E-Mails manuell auf der jeweiligen
        Lead-Seite protokolliert werden.
      </div>

      <div className="flex gap-3">
        <a
          href="/api/integrations/google/start"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Mit Google verbinden
        </a>
        <a
          href="/api/integrations/microsoft/start"
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Mit Microsoft verbinden
        </a>
      </div>
      {(!googleConfigured || !microsoftConfigured) && (
        <p className="text-xs text-zinc-400">
          Hinweis: Nicht konfigurierte Anbieter führen zu einer Fehlermeldung, bis die
          entsprechenden OAuth-Zugangsdaten hinterlegt sind.
        </p>
      )}

      {accounts.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Noch kein Konto verbunden.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3">E-Mail</th>
                <th className="px-4 py-3">Anbieter</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {accounts.map((account) => (
                <tr key={account.id}>
                  <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                    {account.emailAddress}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {account.provider}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{account.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
