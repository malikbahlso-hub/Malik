export const MET_VALUES: Record<string, number> = {
  'Laufen': 9.8,
  'Radfahren': 7.5,
  'Schwimmen': 8.0,
  'Krafttraining': 5.0,
  'HIIT': 8.5,
  'Yoga': 3.0,
  'Wandern': 6.0,
  'Fußball': 7.0,
  'Basketball': 6.5,
  'Spazieren': 3.5,
  'Sonstiges': 5.0,
}

export function estimateKcalBurned(type: string, durationMin: number, weightKg: number): number {
  const met = MET_VALUES[type] ?? MET_VALUES.Sonstiges
  return Math.round(met * weightKg * (durationMin / 60))
}
