# Malik CRM

Multi-Tenant CRM für Vertriebsdienstleistungen mit Fokus auf B2B-Kaltakquise:
Kontakt-/Firmenverwaltung, Lead-Pipeline (Kanban), Aufgaben/Wiedervorlagen,
Call-Logging, E-Mail-Integration, Angebote, Reporting, Automatisierungen und
ein eingeschränktes Kunden-Portal.

## Tech-Stack

- **Next.js 16** (App Router, Server Components, Server Actions) + TypeScript
- **PostgreSQL** über **Prisma ORM 7** (Driver-Adapter `@prisma/adapter-pg`)
- **Tailwind CSS 4**
- Eigene Auth (E-Mail/Passwort, bcrypt, DB-gestützte Sessions über httpOnly-Cookies) –
  kein externer Auth-Anbieter

## Rollen & Mandantenmodell

- **Mandant (Tenant)**: ein Auftraggeber-Unternehmen (die Vertriebsdienstleistung
  selbst). Alle Daten sind strikt pro `tenantId` isoliert.
- **GESCHAEFTSFUEHRER**: voller Zugriff inkl. Team-/Einstellungsverwaltung.
- **PARTNER**: operativer Vertriebszugriff (Kontakte, Leads, Aufgaben, Angebote),
  kein Zugriff auf Team-/Systemeinstellungen.
- **KUNDE**: eingeschränktes Portal (`/portal`) für Endkunden – sieht nur eigene
  Leads/Angebote/Aufgaben (verknüpft über einen `Contact`-Datensatz), kann
  Angebote annehmen/ablehnen.

## Setup

### Voraussetzungen

- Node.js 20.19+ (getestet mit 22)
- PostgreSQL 14+

### Installation

```bash
npm install
cp .env.example .env   # falls vorhanden, sonst siehe unten
```

`.env` benötigt mindestens:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/malik_crm?schema=public"
TOKEN_ENCRYPTION_KEY="<32-byte-hex, z.B. via `openssl rand -hex 32`>"
CRON_SECRET="<beliebiges Secret für /api/automations/run>"

# Optional, für echte E-Mail-Integration (siehe unten):
# GOOGLE_CLIENT_ID=
# GOOGLE_CLIENT_SECRET=
# MICROSOFT_CLIENT_ID=
# MICROSOFT_CLIENT_SECRET=
```

### Datenbank

```bash
npx prisma migrate dev   # Schema anwenden
npx prisma db seed       # Demo-Daten laden (optional, empfohlen für den ersten Test)
```

Demo-Zugänge nach dem Seed (Passwort jeweils `Demo1234!`):

| Rolle              | E-Mail             |
|---------------------|---------------------|
| Geschäftsführer      | `gf@demo.local`      |
| Partner              | `partner@demo.local` |
| Kunde (Portal)        | `kunde@demo.local`   |

Alternativ kann über `/register` eine komplett neue Firma (neuer Mandant) mit
eigenem Geschäftsführer-Konto angelegt werden.

### Entwicklung

```bash
npm run dev
```

App läuft unter `http://localhost:3000`.

## Funktionsübersicht

- **Kontakte & Firmen**: CRUD, Verknüpfung Kontakt ↔ Firma.
- **Pipeline**: Kanban mit den Stages `Lead → Qualifizierung → Angebot →
  Abschluss → Kundenbetreuung` (+ `Verloren`), Drag & Drop, Aktivitäten-Log je
  Lead, Lead-Quelle (gekauft/selbst generiert/Empfehlung/Website).
- **Aufgaben/Wiedervorlagen**: mit Fälligkeit, Zuweisung, Verknüpfung zu
  Lead/Kontakt, Überfällig-Kennzeichnung.
- **Call-Logging**: manuelles Protokollieren von Anrufen (Richtung, Ergebnis,
  Dauer, Notiz) je Lead. Die Datenfelder `externalProvider`/`externalCallSid`
  sind für eine spätere Telefonie-Provider-Integration (z. B. Twilio) bereits
  vorgesehen.
- **E-Mail-Integration**: Grundgerüst für Google/Microsoft-OAuth
  (`/settings/email`, `/api/integrations/{google,microsoft}/{start,callback}`).
  Ohne hinterlegte `GOOGLE_CLIENT_ID`/`MICROSOFT_CLIENT_ID` erscheint ein
  klarer Hinweis statt eines Fehlers. Bis ein Postfach verbunden ist, können
  E-Mails manuell je Lead protokolliert werden.
- **Angebote**: Positionen, automatische Angebotsnummer, Statuswechsel, druck-
  bzw. PDF-fähige Ansicht (`/quotes/[id]/print`, per Browser-Druckdialog).
- **Reporting**: Umsatz (gewonnene Leads), Conversion-Rate, angenommene
  Angebote, überfällige Aufgaben, Pipeline-Übersicht als Balkenchart.
- **Automatisierungen** (`/settings/automations`):
  - *Stage-Wechsel-Regeln* feuern sofort beim Verschieben eines Leads.
  - *Inaktivitäts-Regeln* (Lead X Tage ohne Kontakt) werden über
    `GET /api/automations/run` geprüft – gedacht für einen externen Scheduler
    (z. B. Vercel Cron oder System-Cronjob, täglich), abgesichert per
    `Authorization: Bearer <CRON_SECRET>`. Im Dashboard gibt es zusätzlich
    einen manuellen "Jetzt ausführen"-Button zum Testen.
- **Kunden-Portal** (`/portal`): wird über "Portalzugang einrichten" auf der
  Kontakt-Detailseite pro Kontakt aktiviert. Kunden sehen ausschließlich die
  eigenen Leads/Angebote/Aufgaben und können Angebote annehmen/ablehnen.

## Bekannte Einschränkungen / offene Punkte

- **E-Mail-Integration**: Der OAuth-Code (Autorisierungs-URL, Token-Exchange,
  Speicherung verschlüsselter Tokens) ist vollständig implementiert, konnte in
  dieser Umgebung aber **nicht gegen echte Google-/Microsoft-Zugangsdaten
  getestet werden**, da keine solchen Zugangsdaten verfügbar sind. Für den
  produktiven Einsatz müssen eigene OAuth-Client-IDs/Secrets bei Google Cloud
  Console bzw. Microsoft Entra ID angelegt und als Umgebungsvariablen
  hinterlegt werden. Der eigentliche Nachrichten-Sync (Abruf/Versand über
  Gmail-/Graph-API) ist noch nicht implementiert – aktuell werden nur Konten
  verbunden und Tokens gespeichert.
- **Telefonie-Integration**: Aktuell rein manuelles Call-Logging. Für eine
  Twilio-o.ä.-Anbindung sind die Datenfelder vorbereitet; ein Webhook-Endpoint
  müsste ergänzt werden.
- **Automatisierungen**: Für den produktiven Betrieb muss `/api/automations/run`
  über einen externen Scheduler regelmäßig aufgerufen werden (z. B. Vercel
  Cron). Es läuft kein eigener Hintergrund-Worker im Next.js-Prozess.
- **Seed-Skript** (`prisma/seed.ts`) ist nur für Tenant/User idempotent
  (`upsert`); erneutes Ausführen legt zusätzliche Demo-Firmen/-Leads an.

## Kostenlos deployen (Vercel + Neon)

Für Test-/Übungszwecke reicht eine komplett kostenlose Kombination aus Vercel
(Hosting) und Neon (Postgres). Beides erfordert ein eigenes, kostenloses Konto
(keine Kreditkarte nötig) – das kann niemand anders für dich einrichten, da es
an deine E-Mail-/GitHub-Anmeldung gebunden ist. Ablauf:

1. **Datenbank**: Auf [neon.tech](https://neon.tech) kostenlos registrieren,
   neues Projekt anlegen, die **pooled connection string** kopieren (wichtig
   für serverlose Funktionen).
2. **Vercel**: Auf [vercel.com](https://vercel.com) mit GitHub einloggen,
   "Add New Project" → Repository `malikbahlso-hub/Malik` auswählen,
   Branch `claude/upbeat-lovelace-vsfz63` (oder `main`, falls gemerged).
3. **Umgebungsvariablen** in Vercel unter Project Settings → Environment
   Variables eintragen (Werte wie in `.env.example`, aber echte Secrets
   generieren, z. B. `openssl rand -hex 32`):
   - `DATABASE_URL` → die Neon-Connection-String
   - `TOKEN_ENCRYPTION_KEY`
   - `CRON_SECRET`
4. **Deploy** klicken. Vercel baut automatisch (`next build`).
5. Einmalig Migration + Seed gegen die Neon-DB ausführen (lokal, mit der
   Neon-`DATABASE_URL` in `.env`): `npx prisma migrate deploy && npx prisma db seed`.
6. Der in `vercel.json` hinterlegte Cron-Job ruft täglich automatisch
   `/api/automations/run` auf (Vercel sendet dabei automatisch
   `Authorization: Bearer $CRON_SECRET`, wenn die Env-Variable so heißt).

Hinweis: Der kostenlose Vercel-"Hobby"-Plan ist laut Nutzungsbedingungen nicht
für kommerzielle Nutzung vorgesehen – für Testen/Üben ist er aber genau richtig.
Sobald daraus ein echter Geschäftsbetrieb wird, auf einen kostenpflichtigen
Plan wechseln.

## Nützliche Befehle

```bash
npx prisma studio          # Datenbank-GUI
npx prisma migrate dev     # neue Migration nach Schema-Änderung
npx prisma generate        # Prisma Client neu generieren
npx tsc --noEmit           # Type-Check
```
