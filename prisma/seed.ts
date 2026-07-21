import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const DEMO_PASSWORD = "Demo1234!";

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const tenant = await prisma.tenant.upsert({
    where: { slug: "acme-vertrieb-demo" },
    update: {},
    create: { name: "Acme Vertrieb GmbH", slug: "acme-vertrieb-demo" },
  });

  const gf = await prisma.user.upsert({
    where: { email: "gf@demo.local" },
    update: {},
    create: {
      tenantId: tenant.id,
      email: "gf@demo.local",
      name: "Greta Führmann",
      passwordHash,
      role: "GESCHAEFTSFUEHRER",
    },
  });

  const partner = await prisma.user.upsert({
    where: { email: "partner@demo.local" },
    update: {},
    create: {
      tenantId: tenant.id,
      email: "partner@demo.local",
      name: "Peter Partner",
      passwordHash,
      role: "PARTNER",
    },
  });

  const nordwind = await prisma.company.create({
    data: {
      tenantId: tenant.id,
      name: "Nordwind Logistik AG",
      industry: "Logistik",
      website: "https://nordwind-logistik.example",
      phone: "+49 40 1234567",
    },
  });

  const bergmann = await prisma.company.create({
    data: {
      tenantId: tenant.id,
      name: "Bergmann Maschinenbau GmbH",
      industry: "Maschinenbau",
      website: "https://bergmann-maschinenbau.example",
      phone: "+49 89 7654321",
    },
  });

  const sonnenklar = await prisma.company.create({
    data: {
      tenantId: tenant.id,
      name: "Sonnenklar Versicherungen",
      industry: "Versicherung",
      website: "https://sonnenklar-versicherungen.example",
    },
  });

  const contactNordwind = await prisma.contact.create({
    data: {
      tenantId: tenant.id,
      companyId: nordwind.id,
      firstName: "Julia",
      lastName: "Nordmann",
      email: "j.nordmann@nordwind-logistik.example",
      phone: "+49 40 1234568",
      position: "Vertriebsleitung",
    },
  });

  const contactBergmann = await prisma.contact.create({
    data: {
      tenantId: tenant.id,
      companyId: bergmann.id,
      firstName: "Klaus",
      lastName: "Bergmann",
      email: "k.bergmann@bergmann-maschinenbau.example",
      phone: "+49 89 7654322",
      position: "Geschäftsführer",
    },
  });

  const contactSonnenklar = await prisma.contact.create({
    data: {
      tenantId: tenant.id,
      companyId: sonnenklar.id,
      firstName: "Anna",
      lastName: "Sommer",
      email: "a.sommer@sonnenklar-versicherungen.example",
      position: "Einkauf",
    },
  });

  // Won customer: Bergmann is already in Kundenbetreuung and gets portal access
  const wonLead = await prisma.lead.create({
    data: {
      tenantId: tenant.id,
      title: "Kaltakquise-Paket Bergmann Maschinenbau",
      stage: "KUNDENBETREUUNG",
      source: "EMPFEHLUNG",
      value: 18000,
      companyId: bergmann.id,
      contactId: contactBergmann.id,
      ownerId: gf.id,
      lastContactedAt: new Date(),
      closedAt: new Date(),
    },
  });

  await prisma.user.upsert({
    where: { email: "kunde@demo.local" },
    update: {},
    create: {
      tenantId: tenant.id,
      email: "kunde@demo.local",
      name: "Klaus Bergmann",
      passwordHash,
      role: "KUNDE",
      customerContactId: contactBergmann.id,
    },
  });

  const acceptedQuote = await prisma.quote.create({
    data: {
      tenantId: tenant.id,
      leadId: wonLead.id,
      quoteNumber: "ANG-0001",
      status: "ANGENOMMEN",
      createdById: gf.id,
      sentAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      decidedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          { description: "Kaltakquise-Kampagne (3 Monate)", quantity: 3, unitPrice: 5000, position: 0 },
          { description: "Setup & Onboarding", quantity: 1, unitPrice: 3000, position: 1 },
        ],
      },
    },
  });

  const angebotLead = await prisma.lead.create({
    data: {
      tenantId: tenant.id,
      title: "Kaltakquise-Paket Nordwind Logistik",
      stage: "ANGEBOT",
      source: "SELBST_GENERIERT",
      value: 9000,
      companyId: nordwind.id,
      contactId: contactNordwind.id,
      ownerId: partner.id,
      lastContactedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.quote.create({
    data: {
      tenantId: tenant.id,
      leadId: angebotLead.id,
      quoteNumber: "ANG-0002",
      status: "VERSENDET",
      createdById: partner.id,
      sentAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      items: {
        create: [{ description: "Kaltakquise-Kampagne (1 Monat)", quantity: 1, unitPrice: 9000, position: 0 }],
      },
    },
  });

  const qualifizierungLead = await prisma.lead.create({
    data: {
      tenantId: tenant.id,
      title: "Erstgespräch Sonnenklar Versicherungen",
      stage: "QUALIFIZIERUNG",
      source: "GEKAUFT",
      value: 6000,
      companyId: sonnenklar.id,
      contactId: contactSonnenklar.id,
      ownerId: partner.id,
      lastContactedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    },
  });

  const freshLead = await prisma.lead.create({
    data: {
      tenantId: tenant.id,
      title: "Kaltakquise-Anfrage über Website",
      stage: "LEAD",
      source: "WEBSITE",
      ownerId: partner.id,
    },
  });

  const lostLead = await prisma.lead.create({
    data: {
      tenantId: tenant.id,
      title: "Angebot Maschinenbau Süd",
      stage: "VERLOREN",
      source: "GEKAUFT",
      ownerId: partner.id,
      lostReason: "Budget wurde gestrichen",
      closedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.leadStageHistory.createMany({
    data: [
      { leadId: wonLead.id, fromStage: "ABSCHLUSS", toStage: "KUNDENBETREUUNG" },
      { leadId: angebotLead.id, fromStage: "QUALIFIZIERUNG", toStage: "ANGEBOT" },
      { leadId: lostLead.id, fromStage: "ANGEBOT", toStage: "VERLOREN" },
    ],
  });

  await prisma.activity.createMany({
    data: [
      {
        tenantId: tenant.id,
        leadId: wonLead.id,
        userId: gf.id,
        type: "ANGEBOT",
        message: `Angebot ${acceptedQuote.quoteNumber} angenommen`,
      },
      {
        tenantId: tenant.id,
        leadId: angebotLead.id,
        userId: partner.id,
        type: "ANRUF",
        message: "Anruf protokolliert: Termin vereinbart",
      },
      {
        tenantId: tenant.id,
        leadId: freshLead.id,
        type: "LEAD_ERSTELLT",
        message: `Lead "${freshLead.title}" wurde angelegt`,
      },
    ],
  });

  await prisma.callLog.create({
    data: {
      tenantId: tenant.id,
      leadId: angebotLead.id,
      contactId: contactNordwind.id,
      userId: partner.id,
      direction: "AUSGEHEND",
      outcome: "TERMIN_VEREINBART",
      durationSec: 240,
      notes: "Folgetermin für Angebotsbesprechung vereinbart.",
    },
  });

  await prisma.task.createMany({
    data: [
      {
        tenantId: tenant.id,
        title: "Follow-up-Anruf Nordwind Logistik",
        leadId: angebotLead.id,
        assigneeId: partner.id,
        createdById: partner.id,
        dueAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      },
      {
        tenantId: tenant.id,
        title: "Qualifizierungsgespräch Sonnenklar terminieren",
        leadId: qualifizierungLead.id,
        assigneeId: partner.id,
        createdById: gf.id,
        dueAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // überfällig
      },
      {
        tenantId: tenant.id,
        title: "Neuen Lead von Website qualifizieren",
        leadId: freshLead.id,
        assigneeId: partner.id,
        createdById: partner.id,
        dueAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  await prisma.automationRule.createMany({
    data: [
      {
        tenantId: tenant.id,
        name: "Follow-up nach 7 Tagen Inaktivität",
        trigger: "LEAD_INAKTIV",
        thresholdDays: 7,
        taskTitleTemplate: "Dringend nachfassen: {{lead}}",
        taskDueInDays: 1,
      },
      {
        tenantId: tenant.id,
        name: "Angebot vorbereiten",
        trigger: "LEAD_STAGE_GEAENDERT",
        stage: "ANGEBOT",
        taskTitleTemplate: "Angebot erstellen für {{lead}}",
        taskDueInDays: 2,
      },
    ],
  });

  console.log("Seed abgeschlossen.");
  console.log(`Tenant: ${tenant.name} (${tenant.slug})`);
  console.log(`Login Geschäftsführer: gf@demo.local / ${DEMO_PASSWORD}`);
  console.log(`Login Partner:         partner@demo.local / ${DEMO_PASSWORD}`);
  console.log(`Login Kunde (Portal):  kunde@demo.local / ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
