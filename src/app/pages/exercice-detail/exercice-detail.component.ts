import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ContributionGraphComponent } from '../../components/contribution-graph/contribution-graph.component';
import { BodyMapComponent } from '../../components/body-map/body-map.component';
import {
  DIFFICULTE_LABELS,
  Difficulte,
  ExerciseLog,
  ExerciseType,
  SessionLog,
  SetRow,
  Zone,
  ZONE_LABELS,
  exerciseTypeLabel,
} from '../../models/fitness.model';
import { StorageService } from '../../services/storage.service';

interface Realisation {
  sessionId: string;
  date: string;
  log: ExerciseLog;
}

@Component({
  selector: 'app-exercice-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, ContributionGraphComponent, BodyMapComponent],
  templateUrl: './exercice-detail.component.html',
  styleUrl: './exercice-detail.component.scss',
})
export class ExerciceDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly storage = inject(StorageService);
  private readonly from = this.route.snapshot.queryParamMap.get('from');
  readonly exerciceId = this.route.snapshot.paramMap.get('id')!;
  readonly backUrl =
    this.from && /^\/session\/[^/]+$/.test(this.from) ? this.from : '/reglages';
  readonly backQueryParams = this.backUrl.startsWith('/session/')
    ? { focus: this.exerciceId }
    : undefined;
  readonly backLabel =
    this.backUrl === '/reglages' ? '← Réglages' : '← Retour à la séance';

  readonly exercice = computed(
    () => this.storage.exercices().find((e) => e.id === this.exerciceId) ?? null,
  );

  readonly realisations = computed<Realisation[]>(() =>
    this.storage
      .sessions()
      .map((session) => ({
        session,
        log: session.exercices.find((e) => e.exerciceId === this.exerciceId),
      }))
      .filter((entry): entry is { session: SessionLog; log: ExerciseLog } =>
        entry.log != null,
      )
      .map(({ session, log }) => ({
        sessionId: session.id,
        date: session.date,
        log,
      }))
      .sort((a, b) => (a.date < b.date ? 1 : -1)),
  );

  readonly datesByType = computed(() => {
    const map = new Map<string, ExerciseType[]>();
    for (const r of this.realisations()) {
      const types = map.get(r.date) ?? [];
      if (!types.includes(r.log.type)) types.push(r.log.type);
      map.set(r.date, types);
    }
    return map;
  });

  typeLabel(type: ExerciseType): string {
    return exerciseTypeLabel(type);
  }

  difficulteLabel(difficulte: Difficulte): string {
    return DIFFICULTE_LABELS[difficulte];
  }

  zoneLabel(zone: Zone): string {
    return ZONE_LABELS[zone];
  }

  formatSet(set: SetRow, type: ExerciseType): string {
    const bits: string[] = [];
    if (type === 'musculation') {
      if (set.kg != null) bits.push(`${set.kg} kg`);
      if (set.reps != null) bits.push(`${set.reps} reps`);
    } else {
      if (set.distance != null) bits.push(`${set.distance} m`);
      if (set.dureeMin != null) bits.push(`${set.dureeMin} min`);
      if (set.dureeSec != null) bits.push(`${set.dureeSec} s`);
    }
    return bits.join(' · ') || '—';
  }
}
