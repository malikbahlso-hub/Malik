import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { runInactivityAutomations } from "@/lib/automations";

/**
 * Für einen externen Scheduler gedacht (z.B. Vercel Cron oder ein System-Cronjob),
 * der diesen Endpoint täglich aufruft, um LEAD_INAKTIV-Regeln über alle Mandanten
 * hinweg zu prüfen. Absicherung über CRON_SECRET als Bearer-Token.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tenants = await prisma.tenant.findMany({ select: { id: true } });

  let totalCreated = 0;
  for (const tenant of tenants) {
    totalCreated += await runInactivityAutomations(tenant.id);
  }

  return NextResponse.json({ tenantsChecked: tenants.length, tasksCreated: totalCreated });
}
