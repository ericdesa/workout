export type ExerciseType = 'musculation' | 'cardio' | 'yoga';

export function exerciseTypeLabel(type: ExerciseType): string {
  switch (type) {
    case 'musculation': return 'Musculation';
    case 'cardio': return 'Cardio';
    case 'yoga': return 'Yoga';
  }
}

export const ZONES = [
  'pectoraux',
  'dos',
  'epaules',
  'biceps',
  'triceps',
  'avant-bras',
  'abdominaux',
  'fessiers',
  'quadriceps',
  'ischio-jambiers',
  'mollets',
  'adducteurs',
  'abducteurs',
] as const;

export type Zone = (typeof ZONES)[number];

export const ZONE_LABELS: Record<Zone, string> = {
  pectoraux: 'Pectoraux',
  dos: 'Dos',
  epaules: 'Épaules',
  biceps: 'Biceps',
  triceps: 'Triceps',
  'avant-bras': 'Avant-bras',
  abdominaux: 'Abdominaux',
  fessiers: 'Fessiers',
  quadriceps: 'Quadriceps',
  'ischio-jambiers': 'Ischio-jambiers',
  mollets: 'Mollets',
  adducteurs: 'Adducteurs',
  abducteurs: 'Abducteurs',
};

export interface Exercise {
  id: string;
  nom: string;
  type: ExerciseType;
  zones: Zone[];
}

export type Difficulte = 'facile' | 'correct' | 'difficile' | 'tres_difficile';

export const DIFFICULTE_LABELS: Record<Difficulte, string> = {
  facile: 'Facile',
  correct: 'Correct',
  difficile: 'Difficile',
  tres_difficile: 'Très difficile'
};

export interface SetRow {
  kg: number | null; // musculation : charge (kg)
  reps: number | null; // musculation : répétitions
  distance: number | null; // cardio : mètres
  dureeMin: number | null; // cardio/yoga : minutes
  dureeSec: number | null; // cardio/yoga : secondes
}

export interface ExerciseLog {
  exerciceId: string;
  exerciceNom: string;
  type: ExerciseType;
  position: number | null; // position de l'appareil (nombre)
  sets: SetRow[];
  difficulte: Difficulte | null;
  commentaire: string;
}

export interface SessionLog {
  id: string;
  date: string; // ISO yyyy-MM-dd
  exercices: ExerciseLog[];
  notes: string;
}
