import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ContributionGraphComponent } from '../../components/contribution-graph/contribution-graph.component';
import { BodyMapComponent } from '../../components/body-map/body-map.component';
import {
  DIFFICULTE_LABELS,
  Difficulte,
  Exercise,
  ExerciseLog,
  ExerciseType,
  SessionLog,
  SetRow,
  Zone,
  ZONES,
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
  imports: [DatePipe, RouterLink, FormsModule, ContributionGraphComponent, BodyMapComponent],
  templateUrl: './exercice-detail.component.html',
  styleUrl: './exercice-detail.component.scss',
})
export class ExerciceDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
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

  readonly zones = ZONES;
  readonly editing = signal<{
    nom: string;
    type: ExerciseType;
    zones: Zone[];
  } | null>(null);
  readonly saving = signal(false);
  readonly message = signal<string | null>(null);
  readonly historyMessage = signal<string | null>(null);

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

  startEdit(): void {
    const ex = this.exercice();
    if (!ex) return;
    this.message.set(null);
    this.editing.set({
      nom: ex.nom,
      type: ex.type,
      zones: [...ex.zones],
    });
  }

  annulerEdit(): void {
    this.editing.set(null);
  }

  toggleZone(target: Zone[], zone: Zone): void {
    const index = target.indexOf(zone);
    if (index >= 0) {
      target.splice(index, 1);
    } else {
      target.push(zone);
    }
  }

  async saveEdit(): Promise<void> {
    const e = this.editing();
    const ex = this.exercice();
    if (!e || !ex) return;
    const nom = e.nom.trim();
    if (!nom) return;
    this.saving.set(true);
    try {
      await this.storage.updateExercice({
        id: ex.id,
        nom,
        type: e.type,
        zones: [...e.zones],
      });
      this.editing.set(null);
      this.message.set('Exercice enregistré.');
    } catch (err: any) {
      this.message.set('Erreur : ' + (err.message ?? err));
    } finally {
      this.saving.set(false);
    }
  }

  ouvrirRealisation(event: Event, sessionId: string): void {
    const target = event.target as HTMLElement;
    if (target.closest('select, option, button, a, input')) return;
    this.router.navigate(['/session', sessionId], {
      queryParams: { focus: this.exerciceId },
    });
  }

  /** Exercices sélectionnables pour réaffecter une réalisation. */
  exercicesDisponibles(realisation: Realisation): Exercise[] {
    const session = this.storage
      .sessions()
      .find((s) => s.id === realisation.sessionId);
    const utilises = new Set(session?.exercices.map((e) => e.exerciceId));
    return [...this.storage.exercices()]
      .filter(
        (e) => e.id === realisation.log.exerciceId || !utilises.has(e.id),
      )
      .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  }

  async changerExercice(
    realisation: Realisation,
    exerciceId: string,
  ): Promise<void> {
    if (exerciceId === realisation.log.exerciceId) return;
    try {
      await this.storage.reassignExerciseInSession(
        realisation.sessionId,
        this.exerciceId,
        exerciceId,
      );
      this.historyMessage.set('Exercice de la séance mis à jour.');
    } catch (err: any) {
      this.historyMessage.set('Erreur : ' + (err.message ?? err));
    }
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
