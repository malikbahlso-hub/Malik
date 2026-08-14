# Malik

Vertriebsdienstleistung

## Kalorien- & Sport-Tracker

Eine lokale Web-App zum Tracken von Kalorien, Trainingseinheiten, Trainingsplänen und Fortschritt – inklusive proteinreicher Rezepte.

### Entwicklung

```bash
npm install
npm run dev
```

### Tech-Stack

- React + TypeScript + Vite
- Tailwind CSS
- Zustand (State-Management mit localStorage-Persistenz)
- Recharts (Statistik-Charts)
- Open Food Facts API (Lebensmittelsuche)

Alle Daten werden lokal im Browser (localStorage) gespeichert, es gibt keinen Account/Server.

## Malexera Mobile App

Im Ordner [`malexera-app/`](./malexera-app) liegt eine separate React-Native/Expo-App für
[malexera.de](https://www.malexera.de) (Buchungstool & Kundenportal). Siehe
[`malexera-app/README.md`](./malexera-app/README.md) für Setup und Details.
