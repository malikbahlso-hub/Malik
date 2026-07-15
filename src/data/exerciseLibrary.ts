export interface ExerciseInfo {
  name: string
  equipment: string
  description: string
}

export interface MuscleGroup {
  id: string
  name: string
  icon: string
  exercises: ExerciseInfo[]
}

export const exerciseLibrary: MuscleGroup[] = [
  {
    id: 'brust',
    name: 'Brust',
    icon: '🏋️',
    exercises: [
      { name: 'Bankdrücken', equipment: 'Langhantel', description: 'Grundübung für die gesamte Brustmuskulatur, auch mit Kurzhanteln möglich.' },
      { name: 'Liegestütze', equipment: 'Körpergewicht', description: 'Klassiker ohne Geräte, Schwierigkeit über Handstellung oder erhöhte Füße steuerbar.' },
      { name: 'Schrägbankdrücken', equipment: 'Langhantel/Kurzhanteln', description: 'Betont den oberen Brustbereich stärker als flaches Bankdrücken.' },
      { name: 'Butterfly / Cable Crossover', equipment: 'Maschine/Kabelzug', description: 'Isolationsübung, gut zum gezielten Ausreizen am Ende eines Workouts.' },
      { name: 'Dips (Brust-Variante)', equipment: 'Barren/Körpergewicht', description: 'Oberkörper leicht nach vorne geneigt für stärkere Brustbeteiligung.' },
    ],
  },
  {
    id: 'ruecken',
    name: 'Rücken',
    icon: '🎽',
    exercises: [
      { name: 'Klimmzüge', equipment: 'Klimmzugstange/Körpergewicht', description: 'Eine der effektivsten Übungen für den oberen Rücken und Latissimus.' },
      { name: 'Rudern vorgebeugt', equipment: 'Langhantel', description: 'Baut Dicke im mittleren Rücken auf, auf geraden Rücken achten.' },
      { name: 'Latzug', equipment: 'Maschine/Kabelzug', description: 'Gute Klimmzug-Alternative mit einstellbarem Gewicht.' },
      { name: 'Kreuzheben', equipment: 'Langhantel', description: 'Ganzkörper-Grundübung mit starkem Fokus auf unteren Rücken und Beinbeuger.' },
      { name: 'Face Pulls', equipment: 'Kabelzug', description: 'Stärkt die hintere Schulter und obere Rückenmuskulatur, gut für die Haltung.' },
    ],
  },
  {
    id: 'beine',
    name: 'Beine',
    icon: '🦵',
    exercises: [
      { name: 'Kniebeugen', equipment: 'Langhantel/Körpergewicht', description: 'Die Grundübung für die gesamte Beinmuskulatur und den Rumpf.' },
      { name: 'Ausfallschritte', equipment: 'Körpergewicht/Kurzhanteln', description: 'Trainiert Beine einseitig und verbessert die Stabilität.' },
      { name: 'Beinpresse', equipment: 'Maschine', description: 'Gelenkschonende Alternative zur Kniebeuge mit hoher Belastbarkeit.' },
      { name: 'Rumänisches Kreuzheben', equipment: 'Langhantel/Kurzhanteln', description: 'Fokus auf Beinbeuger und Gesäß, wichtig für die Balance zur Kniebeuge.' },
      { name: 'Wadenheben', equipment: 'Maschine/Körpergewicht', description: 'Isoliert die Wadenmuskulatur, hohe Wiederholungszahlen sinnvoll.' },
    ],
  },
  {
    id: 'schultern',
    name: 'Schultern',
    icon: '🤸',
    exercises: [
      { name: 'Schulterdrücken', equipment: 'Langhantel/Kurzhanteln', description: 'Grundübung für die gesamte Schultermuskulatur.' },
      { name: 'Seitheben', equipment: 'Kurzhanteln', description: 'Isoliert den seitlichen Schulterkopf für breitere Schultern.' },
      { name: 'Frontheben', equipment: 'Kurzhanteln', description: 'Trainiert den vorderen Schulterkopf, in Maßen dosieren.' },
      { name: 'Arnold Press', equipment: 'Kurzhanteln', description: 'Rotationsbewegung, die mehrere Schulterbereiche gleichzeitig anspricht.' },
      { name: 'Reverse Flys', equipment: 'Kurzhanteln/Kabelzug', description: 'Stärkt die hintere Schulter, wichtig für ein ausgewogenes Schulterbild.' },
    ],
  },
  {
    id: 'bizeps',
    name: 'Bizeps',
    icon: '💪',
    exercises: [
      { name: 'Bizepscurls', equipment: 'Langhantel/Kurzhanteln', description: 'Klassische Grundübung für den zweiköpfigen Armmuskel.' },
      { name: 'Hammercurls', equipment: 'Kurzhanteln', description: 'Neutraler Griff, bezieht zusätzlich den Unterarm mit ein.' },
      { name: 'Konzentrationscurls', equipment: 'Kurzhantel', description: 'Isolierte Ausführung im Sitzen für maximale Kontrolle.' },
      { name: 'Curls am Kabel', equipment: 'Kabelzug', description: 'Konstante Spannung über die gesamte Bewegung.' },
    ],
  },
  {
    id: 'trizeps',
    name: 'Trizeps',
    icon: '🔱',
    exercises: [
      { name: 'Trizepsdrücken am Kabel', equipment: 'Kabelzug', description: 'Einfache, gelenkschonende Isolationsübung für den Trizeps.' },
      { name: 'Dips', equipment: 'Barren/Körpergewicht', description: 'Aufrechte Ausführung betont stärker den Trizeps statt die Brust.' },
      { name: 'Trizepsstrecken über Kopf', equipment: 'Kurzhantel/Kabelzug', description: 'Dehnt den Trizeps stark vor, guter Fokus auf den langen Kopf.' },
      { name: 'Enges Bankdrücken', equipment: 'Langhantel', description: 'Schmaler Griff verlagert die Belastung stärker auf den Trizeps.' },
    ],
  },
  {
    id: 'bauch',
    name: 'Bauch / Core',
    icon: '🧘',
    exercises: [
      { name: 'Plank', equipment: 'Körpergewicht', description: 'Statische Übung für die gesamte Rumpfstabilität, Dauer langsam steigern.' },
      { name: 'Crunches', equipment: 'Körpergewicht', description: 'Klassische Übung für die gerade Bauchmuskulatur.' },
      { name: 'Beinheben', equipment: 'Körpergewicht', description: 'Fokus auf unteren Bauch, hängend oder liegend ausführbar.' },
      { name: 'Russian Twists', equipment: 'Körpergewicht/Kurzhantel', description: 'Trainiert die schrägen Bauchmuskeln durch Rotation.' },
      { name: 'Mountain Climbers', equipment: 'Körpergewicht', description: 'Dynamische Core-Übung mit zusätzlichem Cardio-Effekt.' },
    ],
  },
  {
    id: 'ganzkoerper',
    name: 'Ganzkörper / Cardio',
    icon: '🔥',
    exercises: [
      { name: 'Burpees', equipment: 'Körpergewicht', description: 'Intensive Ganzkörperübung, die Kraft und Ausdauer kombiniert.' },
      { name: 'Kettlebell Swings', equipment: 'Kettlebell', description: 'Explosive Hüftstreckung, trainiert Rücken, Gesäß und Ausdauer.' },
      { name: 'Jumping Jacks', equipment: 'Körpergewicht', description: 'Einfaches Aufwärmen oder Cardio-Intervall ohne Geräte.' },
      { name: 'Bergsteiger (Mountain Climbers)', equipment: 'Körpergewicht', description: 'Kombiniert Core-Stabilität mit erhöhter Herzfrequenz.' },
    ],
  },
]
