import { Component, computed, input } from '@angular/core';
import { Zone } from '../../models/fitness.model';
import {
  CONTOUR_ARRIERE,
  CONTOUR_AVANT,
  CORPS_ARRIERE,
  CORPS_AVANT,
} from './body-map.data';
import type { MuscleSvg } from './body-map.data';

interface MusclePath {
  d: string;
  fill: string;
  stroke: string;
}

const FOND_MUSCLE = '#2a303a';
const CONTOUR_MUSCLE = '#1b1f26';

/** Zones représentées sur la vue de face. */
const ZONES_AVANT: Record<string, Zone[]> = {
  chest: ['pectoraux'],
  abs: ['abdominaux'],
  obliques: ['abdominaux'],
  deltoids: ['epaules'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  forearm: ['avant-bras'],
  quadriceps: ['quadriceps'],
  adductors: ['adducteurs'],
  calves: ['mollets'],
};

/** Zones représentées sur la vue de dos. */
const ZONES_ARRIERE: Record<string, Zone[]> = {
  'upper-back': ['dos'],
  'lower-back': ['dos'],
  trapezius: ['dos'],
  deltoids: ['epaules'],
  triceps: ['triceps'],
  forearm: ['avant-bras'],
  gluteal: ['fessiers', 'abducteurs'],
  hamstring: ['ischio-jambiers'],
  adductors: ['adducteurs'],
  calves: ['mollets'],
};

@Component({
  selector: 'app-body-map',
  standalone: true,
  templateUrl: './body-map.component.html',
  styleUrl: './body-map.component.scss',
})
export class BodyMapComponent {
  readonly zones = input<Zone[]>([]);
  /** Intensité 0..1 par zone (0 = vert, 1 = rouge). */
  readonly intensities = input<Partial<Record<Zone, number>>>({});

  readonly contourAvant = CONTOUR_AVANT;
  readonly contourArriere = CONTOUR_ARRIERE;

  readonly avant = computed(() =>
    this.construireChemins(CORPS_AVANT, ZONES_AVANT),
  );

  readonly arriere = computed(() =>
    this.construireChemins(CORPS_ARRIERE, ZONES_ARRIERE),
  );

  private construireChemins(
    corps: MuscleSvg[],
    mapping: Record<string, Zone[]>,
  ): MusclePath[] {
    const actives = new Set(this.zones());
    const intensites = this.intensities();
    const chemins: MusclePath[] = [];

    for (const muscle of corps) {
      let intensite: number | null = null;
      for (const zone of mapping[muscle.slug] ?? []) {
        if (!actives.has(zone)) continue;
        intensite = Math.max(intensite ?? 0, intensites[zone] ?? 0);
      }

      let fill = FOND_MUSCLE;
      let stroke = CONTOUR_MUSCLE;
      if (intensite !== null) {
        const t = Math.min(1, Math.max(0, intensite));
        const hue = Math.round(120 * (1 - t));
        fill = `hsl(${hue}, 70%, 52%)`;
        stroke = `hsl(${hue}, 65%, 28%)`;
      }

      for (const d of muscle.paths) {
        chemins.push({ d, fill, stroke });
      }
    }

    return chemins;
  }
}
