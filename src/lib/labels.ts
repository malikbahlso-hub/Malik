import { Role, LeadStage, LeadSource, TaskStatus, CallOutcome, QuoteStatus, ActivityType, AutomationTrigger } from "@/generated/prisma/enums";

export const roleLabels: Record<Role, string> = {
  GESCHAEFTSFUEHRER: "Geschäftsführer",
  PARTNER: "Partner",
  KUNDE: "Kunde",
};

export const leadStageLabels: Record<LeadStage, string> = {
  LEAD: "Lead",
  QUALIFIZIERUNG: "Qualifizierung",
  ANGEBOT: "Angebot",
  ABSCHLUSS: "Abschluss",
  KUNDENBETREUUNG: "Kundenbetreuung",
  VERLOREN: "Verloren",
};

export const leadStageOrder: LeadStage[] = [
  "LEAD",
  "QUALIFIZIERUNG",
  "ANGEBOT",
  "ABSCHLUSS",
  "KUNDENBETREUUNG",
];

export const leadSourceLabels: Record<LeadSource, string> = {
  GEKAUFT: "Gekauft",
  SELBST_GENERIERT: "Selbst generiert",
  EMPFEHLUNG: "Empfehlung",
  WEBSITE: "Website",
  SONSTIGES: "Sonstiges",
};

export const taskStatusLabels: Record<TaskStatus, string> = {
  OFFEN: "Offen",
  IN_BEARBEITUNG: "In Bearbeitung",
  ERLEDIGT: "Erledigt",
  ABGEBROCHEN: "Abgebrochen",
};

export const callOutcomeLabels: Record<CallOutcome, string> = {
  ERREICHT: "Erreicht",
  MAILBOX: "Mailbox",
  NICHT_ERREICHT: "Nicht erreicht",
  TERMIN_VEREINBART: "Termin vereinbart",
  ABGELEHNT: "Abgelehnt",
  FALSCHE_NUMMER: "Falsche Nummer",
};

export const quoteStatusLabels: Record<QuoteStatus, string> = {
  ENTWURF: "Entwurf",
  VERSENDET: "Versendet",
  ANGENOMMEN: "Angenommen",
  ABGELEHNT: "Abgelehnt",
  ABGELAUFEN: "Abgelaufen",
};

export const automationTriggerLabels: Record<AutomationTrigger, string> = {
  LEAD_INAKTIV: "Lead inaktiv (X Tage kein Kontakt)",
  LEAD_STAGE_GEAENDERT: "Stage-Wechsel erreicht",
};

export const activityTypeLabels: Record<ActivityType, string> = {
  LEAD_ERSTELLT: "Lead erstellt",
  STAGE_GEAENDERT: "Stage geändert",
  NOTIZ: "Notiz",
  ANRUF: "Anruf",
  EMAIL: "E-Mail",
  AUFGABE: "Aufgabe",
  ANGEBOT: "Angebot",
  AUTOMATISIERUNG: "Automatisierung",
};
