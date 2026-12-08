import { Exercise, Zone } from '../models/fitness.model';

export const EXERCICES_INITIAUX: Exercise[] = [
  {
    id: 'leg-press',
    nom: 'Leg press',
    type: 'musculation',
    zones: ['quadriceps', 'fessiers', 'ischio-jambiers', 'mollets'],
  },
  { id: 'low-row', nom: 'Low row', type: 'musculation', zones: ['dos', 'biceps'] },
  {
    id: 'arm-curl',
    nom: 'Arm curl',
    type: 'musculation',
    zones: ['biceps', 'avant-bras'],
  },
  {
    id: 'abductor',
    nom: 'Abductor',
    type: 'musculation',
    zones: ['fessiers', 'abducteurs'],
  },
  {
    id: 'prone-leg-curl',
    nom: 'Prone leg curl',
    type: 'musculation',
    zones: ['ischio-jambiers', 'mollets'],
  },
  {
    id: 'total-abdominal',
    nom: 'Total abdominal',
    type: 'musculation',
    zones: ['abdominaux'],
  },
  {
    id: 'tirage-vertical',
    nom: 'Tirage vertical poitrine',
    type: 'musculation',
    zones: ['dos', 'biceps'],
  },
  {
    id: 'chest-press',
    nom: 'Chest press',
    type: 'musculation',
    zones: ['pectoraux', 'triceps', 'epaules'],
  },
  {
    id: 'tapis',
    nom: 'Tapis',
    type: 'cardio',
    zones: ['quadriceps', 'ischio-jambiers', 'fessiers', 'mollets'],
  },
  {
    id: 'abdominal-crunch',
    nom: 'Abdominal crunch',
    type: 'musculation',
    zones: ['abdominaux'],
  },
  {
    id: 'leg-extension',
    nom: 'Leg extension',
    type: 'musculation',
    zones: ['quadriceps'],
  },
  {
    id: 'shoulder-press',
    nom: 'Shoulder press',
    type: 'musculation',
    zones: ['epaules', 'triceps'],
  },
  {
    id: 'marche',
    nom: 'Marche',
    type: 'cardio',
    zones: ['quadriceps', 'ischio-jambiers', 'fessiers', 'mollets'],
  },
  { id: 'yoga', nom: 'Yoga', type: 'yoga', zones: [] },
  { id: 'prenatal-yoga', nom: 'Yoga prénatal', type: 'yoga', zones: [] },
];

/** Zones par défaut pour les exercices connus, d'après les machines Technogym. */
const ZONES_PAR_NOM: Record<string, Zone[]> = {
  'abdominal crunch': ['abdominaux'],
  'abductor exterieur': ['fessiers', 'abducteurs'],
  'abductor interieur': ['adducteurs'],
  abductor: ['fessiers', 'abducteurs'],
  'arm curl': ['biceps', 'avant-bras'],
  'arm extension': ['triceps'],
  'chest press': ['pectoraux', 'triceps', 'epaules'],
  'leg curl': ['ischio-jambiers'],
  'leg extension': ['quadriceps'],
  'leg press': ['quadriceps', 'fessiers', 'ischio-jambiers', 'mollets'],
  'low row': ['dos', 'biceps'],
  pectoral: ['pectoraux', 'epaules'],
  'prone leg curl': ['ischio-jambiers', 'mollets'],
  rameur: ['dos', 'quadriceps', 'fessiers', 'ischio-jambiers', 'biceps'],
  'shoulder press': ['epaules', 'triceps'],
  'tapis / course': ['quadriceps', 'ischio-jambiers', 'fessiers', 'mollets'],
  tapis: ['quadriceps', 'ischio-jambiers', 'fessiers', 'mollets'],
  marche: ['quadriceps', 'ischio-jambiers', 'fessiers', 'mollets'],
  top: ['epaules', 'dos', 'biceps', 'triceps'],
  'total abdominal': ['abdominaux'],
  velo: ['quadriceps', 'ischio-jambiers', 'fessiers', 'mollets'],
  'vertical traction': ['dos', 'biceps'],
  'tirage vertical poitrine': ['dos', 'biceps'],
  yoga: [],
  'yoga prenatal': [],
};

function normaliserNom(nom: string): string {
  return nom
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

/** Renvoie les zones connues pour un nom d'exercice (vide si inconnu). */
export function zonesParDefaut(nom: string): Zone[] {
  return ZONES_PAR_NOM[normaliserNom(nom)] ?? [];
}
