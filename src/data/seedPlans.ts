import type { TrainingPlan } from '../types'

export const seedPlans: TrainingPlan[] = [
  {
    id: 'seed-ganzkoerper',
    name: 'Ganzkörper (3er Split)',
    description: 'Klassischer Ganzkörperplan für Einsteiger, 3x pro Woche.',
    custom: false,
    days: [
      {
        id: 'seed-gk-tag1',
        name: 'Tag 1',
        exercises: [
          { id: 'gk1-1', name: 'Kniebeugen', sets: 3, reps: '8-10', notes: '' },
          { id: 'gk1-2', name: 'Bankdrücken', sets: 3, reps: '8-10', notes: '' },
          { id: 'gk1-3', name: 'Rudern (Langhantel)', sets: 3, reps: '8-10', notes: '' },
          { id: 'gk1-4', name: 'Plank', sets: 3, reps: '30-45 Sek.', notes: '' },
        ],
      },
      {
        id: 'seed-gk-tag2',
        name: 'Tag 2',
        exercises: [
          { id: 'gk2-1', name: 'Kreuzheben', sets: 3, reps: '6-8', notes: '' },
          { id: 'gk2-2', name: 'Schulterdrücken', sets: 3, reps: '8-10', notes: '' },
          { id: 'gk2-3', name: 'Klimmzüge', sets: 3, reps: 'so viele wie möglich', notes: '' },
          { id: 'gk2-4', name: 'Ausfallschritte', sets: 3, reps: '10 pro Seite', notes: '' },
        ],
      },
      {
        id: 'seed-gk-tag3',
        name: 'Tag 3',
        exercises: [
          { id: 'gk3-1', name: 'Beinpresse', sets: 3, reps: '10-12', notes: '' },
          { id: 'gk3-2', name: 'Dips', sets: 3, reps: '8-10', notes: '' },
          { id: 'gk3-3', name: 'Latzug', sets: 3, reps: '10-12', notes: '' },
          { id: 'gk3-4', name: 'Bizepscurls', sets: 3, reps: '10-12', notes: '' },
        ],
      },
    ],
  },
  {
    id: 'seed-ppl',
    name: 'Push / Pull / Legs',
    description: 'Klassischer PPL-Split für fortgeschrittene Trainierende, 6x pro Woche.',
    custom: false,
    days: [
      {
        id: 'seed-ppl-push',
        name: 'Push (Brust, Schulter, Trizeps)',
        exercises: [
          { id: 'ppl-p1', name: 'Bankdrücken', sets: 4, reps: '6-8', notes: '' },
          { id: 'ppl-p2', name: 'Schulterdrücken', sets: 3, reps: '8-10', notes: '' },
          { id: 'ppl-p3', name: 'Seitheben', sets: 3, reps: '12-15', notes: '' },
          { id: 'ppl-p4', name: 'Trizepsdrücken am Kabel', sets: 3, reps: '10-12', notes: '' },
        ],
      },
      {
        id: 'seed-ppl-pull',
        name: 'Pull (Rücken, Bizeps)',
        exercises: [
          { id: 'ppl-pu1', name: 'Klimmzüge', sets: 4, reps: '6-10', notes: '' },
          { id: 'ppl-pu2', name: 'Rudern (Langhantel)', sets: 3, reps: '8-10', notes: '' },
          { id: 'ppl-pu3', name: 'Face Pulls', sets: 3, reps: '15', notes: '' },
          { id: 'ppl-pu4', name: 'Bizepscurls', sets: 3, reps: '10-12', notes: '' },
        ],
      },
      {
        id: 'seed-ppl-legs',
        name: 'Legs (Beine)',
        exercises: [
          { id: 'ppl-l1', name: 'Kniebeugen', sets: 4, reps: '6-8', notes: '' },
          { id: 'ppl-l2', name: 'Rumänisches Kreuzheben', sets: 3, reps: '8-10', notes: '' },
          { id: 'ppl-l3', name: 'Beinpresse', sets: 3, reps: '10-12', notes: '' },
          { id: 'ppl-l4', name: 'Wadenheben', sets: 4, reps: '15-20', notes: '' },
        ],
      },
    ],
  },
  {
    id: 'seed-home-workout',
    name: 'Home Workout (ohne Geräte)',
    description: 'Bodyweight-Plan für zu Hause, 3x pro Woche, keine Geräte nötig.',
    custom: false,
    days: [
      {
        id: 'seed-hw-tag1',
        name: 'Tag 1 - Oberkörper',
        exercises: [
          { id: 'hw1-1', name: 'Liegestütze', sets: 4, reps: '10-15', notes: '' },
          { id: 'hw1-2', name: 'Diamant-Liegestütze', sets: 3, reps: '8-12', notes: '' },
          { id: 'hw1-3', name: 'Pike Push-ups', sets: 3, reps: '8-12', notes: '' },
          { id: 'hw1-4', name: 'Plank', sets: 3, reps: '45 Sek.', notes: '' },
        ],
      },
      {
        id: 'seed-hw-tag2',
        name: 'Tag 2 - Unterkörper',
        exercises: [
          { id: 'hw2-1', name: 'Kniebeugen', sets: 4, reps: '15-20', notes: '' },
          { id: 'hw2-2', name: 'Ausfallschritte', sets: 3, reps: '12 pro Seite', notes: '' },
          { id: 'hw2-3', name: 'Glute Bridges', sets: 3, reps: '15-20', notes: '' },
          { id: 'hw2-4', name: 'Wadenheben', sets: 4, reps: '20', notes: '' },
        ],
      },
      {
        id: 'seed-hw-tag3',
        name: 'Tag 3 - Ganzkörper & Core',
        exercises: [
          { id: 'hw3-1', name: 'Burpees', sets: 4, reps: '10', notes: '' },
          { id: 'hw3-2', name: 'Mountain Climbers', sets: 3, reps: '30 Sek.', notes: '' },
          { id: 'hw3-3', name: 'Superman', sets: 3, reps: '15', notes: '' },
          { id: 'hw3-4', name: 'Crunches', sets: 3, reps: '20', notes: '' },
        ],
      },
    ],
  },
  {
    id: 'seed-minimal',
    name: 'Minimal-Programm (wenig Zeit & Motivation)',
    description:
      'Nur 15-20 Minuten, 2x pro Woche, keine Geräte nötig. Die Latte liegt bewusst niedrig – Hauptsache, du bleibst dran.',
    custom: false,
    days: [
      {
        id: 'seed-min-tag1',
        name: 'Tag 1 - Express (15 Min)',
        exercises: [
          { id: 'min1-1', name: 'Kniebeugen', sets: 2, reps: '15', notes: 'Locker starten, keine Eile.' },
          { id: 'min1-2', name: 'Liegestütze (ggf. auf den Knien)', sets: 2, reps: '10', notes: '' },
          { id: 'min1-3', name: 'Plank', sets: 2, reps: '20 Sek.', notes: 'Auch 10 Sek. sind ein Erfolg.' },
        ],
      },
      {
        id: 'seed-min-tag2',
        name: 'Tag 2 - Express (15 Min)',
        exercises: [
          { id: 'min2-1', name: 'Ausfallschritte', sets: 2, reps: '10 pro Seite', notes: '' },
          { id: 'min2-2', name: 'Glute Bridges', sets: 2, reps: '15', notes: '' },
          { id: 'min2-3', name: 'Crunches', sets: 2, reps: '15', notes: '' },
        ],
      },
      {
        id: 'seed-min-bonus',
        name: 'Bonus - nur wenn du Lust hast',
        exercises: [
          { id: 'min3-1', name: 'Spaziergang', sets: 1, reps: '10-15 Min.', notes: 'Zählt auch als Bewegung.' },
          { id: 'min3-2', name: 'Dehnen', sets: 1, reps: '5 Min.', notes: 'Ganz entspannt, kein Muss.' },
        ],
      },
    ],
  },
]
