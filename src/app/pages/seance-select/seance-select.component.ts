import { Component, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { StorageService } from '../../services/storage.service';
import { ContributionGraphComponent } from '../../components/contribution-graph/contribution-graph.component';
import { ExerciseType } from '../../models/fitness.model';

@Component({
  selector: 'app-seance-select',
  standalone: true,
  imports: [RouterLink, ContributionGraphComponent],
  templateUrl: './seance-select.component.html',
  styleUrl: './seance-select.component.scss',
})
export class SeanceSelectComponent {
  readonly sessions = computed(() => this.storage.sessions());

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

  nouvelleSeance(): void {
    this.router.navigate(['/seance']);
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
