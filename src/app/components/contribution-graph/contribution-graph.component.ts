import { Component, HostListener, Input, OnChanges, OnInit } from '@angular/core';
import { ExerciseType } from '../../models/fitness.model';

type CellLevel = 'none' | 'standard' | 'yoga' | 'mixed';

interface DayCell {
  date: Date | null;
  iso: string | null;
  level: CellLevel;
  isFuture: boolean;
  isToday: boolean;
}

interface MonthLabel {
  name: string;
  col: number;
}

const MOIS_COURT = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
const JOURS_COURT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

@Component({
  selector: 'app-contribution-graph',
  standalone: true,
  imports: [],
  templateUrl: './contribution-graph.component.html',
  styleUrl: './contribution-graph.component.scss'
})
export class ContributionGraphComponent implements OnChanges, OnInit {
  @Input() datesByType: Map<string, ExerciseType[]> = new Map();

  days: DayCell[] = [];
  monthLabels: MonthLabel[] = [];
  totalCols = 0;
  readonly jours = JOURS_COURT;
  total = 0;
  intervalLabel = '';
  monthsVisible = 6;

  private endMonth = new Date();
  private today: Date = new Date();

  ngOnInit(): void {
    this.updateMonthsVisible();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.updateMonthsVisible();
  }

  ngOnChanges(): void {
    this.today = new Date();
    this.today.setHours(0, 0, 0, 0);
    this.endMonth = new Date(this.today.getFullYear(), this.today.getMonth(), 1);
    this.build();
  }

  private updateMonthsVisible(): void {
    const w = Math.min(window.innerWidth, 960);
    const m = Math.round(w * 0.01311475 - 1.43);
    this.monthsVisible = Math.min(24, Math.max(3, m));
    this.build();
  }

  precedent(): void {
    this.endMonth.setMonth(this.endMonth.getMonth() - this.monthsVisible);
    this.build();
  }

  suivant(): void {
    this.endMonth.setMonth(this.endMonth.getMonth() + this.monthsVisible);
    this.build();
  }

  private toIso(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  private levelFor(types: ExerciseType[] | undefined, isFuture: boolean): CellLevel {
    if (isFuture || !types || types.length === 0) return 'none';
    const hasYoga = types.includes('yoga');
    const hasStandard = types.some((t) => t === 'musculation' || t === 'cardio');
    if (hasYoga && hasStandard) return 'mixed';
    if (hasYoga) return 'yoga';
    return 'standard';
  }

  private build(): void {
    const n = this.monthsVisible;
    const start = new Date(this.endMonth);
    start.setMonth(start.getMonth() - (n - 1));
    start.setDate(1);

    const paddingDays = (start.getDay() + 6) % 7; // 0 = lundi
    const lastOfEnd = new Date(this.endMonth.getFullYear(), this.endMonth.getMonth() + 1, 0);

    const cells: DayCell[] = [];
    for (let i = 0; i < paddingDays; i++) {
      cells.push({ date: null, iso: null, level: 'none', isFuture: false, isToday: false });
    }

    let count = 0;
    const cursor = new Date(start);
    while (cursor <= lastOfEnd) {
      const iso = this.toIso(cursor);
      const isFuture = cursor.getTime() > this.today.getTime();
      const level = this.levelFor(this.datesByType.get(iso), isFuture);
      if (level !== 'none') count++;
      cells.push({
        date: new Date(cursor),
        iso,
        level,
        isFuture,
        isToday: cursor.getTime() === this.today.getTime()
      });
      cursor.setDate(cursor.getDate() + 1);
    }

    this.total = count;
    this.days = cells;
    this.totalCols = Math.ceil(cells.length / 7);

    const labels: MonthLabel[] = [];
    let m = start.getMonth();
    let year = start.getFullYear();
    for (let i = 0; i < n; i++) {
      const firstOfMonth = new Date(year, m, 1);
      const idx = paddingDays + Math.round((firstOfMonth.getTime() - start.getTime()) / 86400000);
      labels.push({ name: MOIS_COURT[m], col: Math.floor(idx / 7) + 1 });
      m++;
      if (m > 11) {
        m = 0;
        year++;
      }
    }
    this.monthLabels = labels;

    const fmt = (d: Date) => d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    this.intervalLabel = `${fmt(start)} – ${fmt(this.endMonth)}`;
  }

  tooltip(cell: DayCell): string {
    if (!cell.date) return '';
    const d = cell.date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
    switch (cell.level) {
      case 'standard': return `${d} — séance 💪`;
      case 'yoga': return `${d} — yoga 🧘`;
      case 'mixed': return `${d} — musculation/cardio + yoga`;
      default: return `${d} — pas de séance`;
    }
  }
}