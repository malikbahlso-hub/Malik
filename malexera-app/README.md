# Malexera App

Mobile App (React Native / Expo) für [malexera.de](https://www.malexera.de) – dient als
**Buchungstool** und **Kundenportal**: Kunden registrieren/melden sich an, fragen Termine an
und sehen den Fortschritt der Zusammenarbeit.

## Tech-Stack

- React Native + Expo (TypeScript)
- React Navigation (Auth-Stack + Tab-Navigation)
- Firebase Auth (E-Mail/Passwort) + Firestore

## Setup

1. Abhängigkeiten installieren:

   ```bash
   cd malexera-app
   npm install
   ```

2. Firebase-Projekt anlegen (falls noch nicht vorhanden) unter <https://console.firebase.google.com>:
   - **Authentication** → Anmeldemethode **E-Mail/Passwort** aktivieren.
   - **Firestore Database** anlegen (Production-Modus).
   - Web-App im Projekt registrieren, um die Config-Werte zu erhalten.

3. `.env.example` nach `.env` kopieren und mit den Firebase-Config-Werten befüllen:

   ```bash
   cp .env.example .env
   ```

4. Firestore-Regeln aus `firestore.rules` in der Firebase Console (Firestore → Regeln)
   veröffentlichen.

5. App starten:

   ```bash
   npm start
   ```

   Danach mit der **Expo Go**-App (iOS/Android) den QR-Code scannen oder im iOS-/Android-Simulator
   öffnen.

## Datenmodell (Firestore)

- `users/{uid}` – Profil (Name, E-Mail, Erstellungsdatum)
- `bookings/{id}` – Terminanfragen (`userId`, `service`, `date`, `time`, `status`, `note`)
  - Kunden können Termine **anfragen** (`status: "angefragt"`); Statusänderungen
    (`bestätigt`/`abgeschlossen`/`storniert`) erfolgen aktuell nur durch das Malexera-Team
    direkt in der Firebase Console – ein Admin-Bereich ist noch nicht Teil dieser App.
- `progress/{id}` – Fortschrittseinträge zur Zusammenarbeit (`userId`, `title`, `description`,
  `status`), ebenfalls vom Malexera-Team gepflegt.

## Offene Punkte / nächste Schritte

- Die Liste der buchbaren Leistungen (`src/types/index.ts` → `SERVICES`) ist aktuell mit
  Platzhaltern befüllt und sollte an die echten Angebote von malexera.de angepasst werden.
- Es gibt noch kein Admin-Interface, um Buchungsstatus zu bestätigen oder Fortschrittseinträge
  anzulegen – dafür bietet sich vorerst die Firebase Console oder perspektivisch ein separates
  Admin-Dashboard an.
- App-Icon/Splash-Screen sowie Branding (Farben/Logo von malexera.de) sind noch nicht final
  eingepflegt (`app.json`, `src/theme/colors.ts`).
- Push-Benachrichtigungen bei Statusänderungen (z. B. bestätigter Termin) sind noch nicht
  implementiert.
