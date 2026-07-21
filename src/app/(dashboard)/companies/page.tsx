import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export default async function CompaniesPage() {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const companies = await prisma.company.findMany({
    where: { tenantId: user.tenantId },
    orderBy: { name: "asc" },
    include: { _count: { select: { contacts: true, leads: true } } },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Firmen</h1>
        <Link
          href="/companies/new"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Neue Firma
        </Link>
      </div>

      {companies.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Noch keine Firmen erfasst.
        </p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Branche</th>
                <th className="px-4 py-3">Telefon</th>
                <th className="px-4 py-3">Kontakte</th>
                <th className="px-4 py-3">Leads</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {companies.map((company) => (
                <tr key={company.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900">
                  <td className="px-4 py-3">
                    <Link
                      href={`/companies/${company.id}`}
                      className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
                    >
                      {company.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {company.industry || "—"}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {company.phone || "—"}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {company._count.contacts}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {company._count.leads}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
