import { Role } from "@/generated/prisma/enums";

export const navItems = [
  { href: "/dashboard", label: "Übersicht", roles: [Role.GESCHAEFTSFUEHRER, Role.PARTNER] },
  { href: "/leads", label: "Pipeline", roles: [Role.GESCHAEFTSFUEHRER, Role.PARTNER] },
  { href: "/contacts", label: "Kontakte", roles: [Role.GESCHAEFTSFUEHRER, Role.PARTNER] },
  { href: "/companies", label: "Firmen", roles: [Role.GESCHAEFTSFUEHRER, Role.PARTNER] },
  { href: "/tasks", label: "Aufgaben", roles: [Role.GESCHAEFTSFUEHRER, Role.PARTNER] },
  { href: "/quotes", label: "Angebote", roles: [Role.GESCHAEFTSFUEHRER, Role.PARTNER] },
  { href: "/settings", label: "Einstellungen", roles: [Role.GESCHAEFTSFUEHRER] },
] as const;
