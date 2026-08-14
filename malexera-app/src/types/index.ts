export type BookingStatus = "angefragt" | "bestätigt" | "abgeschlossen" | "storniert";

export interface Booking {
  id: string;
  userId: string;
  service: string;
  date: string; // ISO date
  time: string; // "HH:mm"
  note?: string;
  status: BookingStatus;
  createdAt: string;
}

export type ProgressStatus = "offen" | "in_arbeit" | "erledigt";

export interface ProgressEntry {
  id: string;
  userId: string;
  title: string;
  description?: string;
  status: ProgressStatus;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  createdAt: string;
}

export const SERVICES = [
  "Erstgespräch",
  "Beratungstermin",
  "Folgetermin",
  "Statusupdate",
] as const;
