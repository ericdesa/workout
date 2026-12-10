import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StorageService } from '../../services/storage.service';
import { ContributionGraphComponent } from '../../components/contribution-graph/contribution-graph.component';
import { BodyMapComponent } from '../../components/body-map/body-map.component';
import { ExerciseType, SessionLog, Zone, ZONE_LABELS } from '../../models/fitness.model';
import {
  distanceSeance as calculerDistanceSeance,
  formatDistance as formaterDistance,
  formatVolume as formaterVolume,
  intensitesZones as calculerIntensites,
  volumeMax as calculerVolumeMax,
  volumeSeance as calculerVolumeSeance,
  volumesZones as calculerVolumesZones,
  zonesTravaillees as calculerZonesTravaillees,
} from '../../utils/zones';

@Component({
  selector: 'app-seance-select',
  standalone: true,
  imports: [RouterLink, FormsModule, ContributionGraphComponent, BodyMapComponent],
  templateUrl: './seance-select.component.html',
  styleUrl: './seance-select.component.scss',
})
export class SeanceSelectComponent {
  readonly sessions = computed(() => this.storage.sessions());

  /** Nombre de séances agrégées pour la carte des zones (0 = tout). */
  readonly nbSeances = signal(4);

  readonly sessionsRecent = computed(() => {
    const sessions = this.sessions();
    const count = this.nbSeances();
    return count === 0 ? sessions : sessions.slice(0, count);
  });

  readonly zones = computed(() =>
    calculerZonesTravaillees(this.sessionsRecent(), this.storage.exercices()),
  );

  private readonly volumes = computed(() =>
    calculerVolumesZones(this.sessionsRecent(), this.storage.exercices()),
  );

  readonly intensites = computed(() => calculerIntensites(this.volumes()));

  readonly volumeMax = computed(() => calculerVolumeMax(this.volumes()));

  /** L'historique contient-il au moins une séance avec du volume soulevé ? */
  readonly afficherVolume = computed(() =>
    this.sessions().some((s) => calculerVolumeSeance(s) > 0),
  );

  /** L'historique contient-il au moins une séance avec de la distance ? */
  readonly afficherDistance = computed(() =>
    this.sessions().some((s) => calculerDistanceSeance(s) > 0),
  );

  readonly datesByType = computed(() => {
    const map = new Map<string, ExerciseType[]>();
    for (const s of this.sessions()) {
      map.set(
        s.date,
        [...new Set(s.exercices.map((e) => e.type))],
      );
    }
    return map;
  });

  constructor(
    private storage: StorageService,
    private router: Router,
  ) {}

  zoneLabel(zone: Zone): string {
    return ZONE_LABELS[zone];
  }

  volumeZone(zone: Zone): number | null {
    return this.volumes().get(zone) ?? null;
  }

  formatVolume(kg: number): string {
    return formaterVolume(kg);
  }

  volumeSeance(session: SessionLog): number {
    return calculerVolumeSeance(session);
  }

  distanceSeance(session: SessionLog): number {
    return calculerDistanceSeance(session);
  }

  formatDistance(metres: number): string {
    return formaterDistance(metres);
  }

  nouvelleSeance(): void {
    this.router.navigate(['/seance']);
  }

  ouvrirSeance(event: MouseEvent, id: string): void {
    if ((event.target as HTMLElement).closest('a')) return;
    this.router.navigate(['/session', id]);
  }

  dateLongue(iso: string): string {
    return new Date(iso).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }
}
