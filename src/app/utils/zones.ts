import {
  Exercise,
  ExerciseLog,
  SessionLog,
  Zone,
  ZONE_LABELS,
} from '../models/fitness.model';

export function isLogDone(log: ExerciseLog): boolean {
  return log.sets.some(
    (set) =>
      set.kg !== null ||
      set.reps !== null ||
      set.distance !== null ||
      set.dureeMin !== null ||
      set.dureeSec !== null,
  );
}

/** Somme des poids soulevés (kg × reps) pour un exercice. */
export function volumeLog(log: ExerciseLog): number {
  let total = 0;
  for (const set of log.sets) {
    if (set.kg == null || set.reps == null) continue;
    total += set.kg * set.reps;
  }
  return total;
}

/** Somme des poids soulevés (kg × reps) pour une séance. */
export function volumeSeance(session: SessionLog): number {
  return session.exercices.reduce((total, log) => total + volumeLog(log), 0);
}

/** Distance totale parcourue (en mètres) pour une séance. */
export function distanceSeance(session: SessionLog): number {
  let total = 0;
  for (const log of session.exercices) {
    // Certaines séries anciennes n'ont pas de propriété `distance` du tout.
    const fromSets = log.sets.reduce((sum, set) => sum + (set.distance ?? 0), 0);
    const hasSetDistance = log.sets.some((set) => set.distance != null);
    // Ancien format : la distance du cardio était stockée sur l'exercice.
    const legacy = (log as ExerciseLog & { distance?: number | null }).distance;
    total +=
      !hasSetDistance && typeof legacy === 'number' ? legacy : fromSets;
  }
  return total;
}

function zonesParExercice(exercices: Exercise[]): Map<string, Zone[]> {
  return new Map(exercices.map((e) => [e.id, e.zones]));
}

/** Somme des poids soulevés par zone sur un ensemble de séances (kg). */
export function volumesZones(
  sessions: SessionLog[],
  exercices: Exercise[],
): Map<Zone, number> {
  const volumes = new Map<Zone, number>();
  const parId = zonesParExercice(exercices);
  for (const session of sessions) {
    for (const log of session.exercices) {
      const volume = volumeLog(log);
      if (volume <= 0) continue;
      for (const zone of parId.get(log.exerciceId) ?? []) {
        volumes.set(zone, (volumes.get(zone) ?? 0) + volume);
      }
    }
  }
  return volumes;
}

/** Intensité 0..1 par zone : volume de la zone / plus gros volume. */
export function intensitesZones(
  volumes: Map<Zone, number>,
): Partial<Record<Zone, number>> {
  const max = volumeMax(volumes);
  const intensites: Partial<Record<Zone, number>> = {};
  for (const [zone, volume] of volumes) {
    intensites[zone] = max > 0 ? volume / max : 0;
  }
  return intensites;
}

/** Volume le plus élevé parmi les zones. */
export function volumeMax(volumes: Map<Zone, number>): number {
  return Math.max(0, ...volumes.values());
}

export function zonesTravaillees(
  sessions: SessionLog[],
  exercices: Exercise[],
): Zone[] {
  const parId = zonesParExercice(exercices);
  const zones = new Set<Zone>();
  for (const session of sessions) {
    for (const log of session.exercices) {
      if (!isLogDone(log)) continue;
      for (const zone of parId.get(log.exerciceId) ?? []) {
        zones.add(zone);
      }
    }
  }
  return [...zones].sort((a, b) =>
    ZONE_LABELS[a].localeCompare(ZONE_LABELS[b], 'fr'),
  );
}

export function formatVolume(kg: number): string {
  return Math.round(kg).toLocaleString('fr-FR');
}

/** Formate une distance en mètres pour un affichage en kilomètres. */
export function formatDistance(metres: number): string {
  return (metres / 1000).toLocaleString('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}
