import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FetchMatricsResponse, Task } from '../../home.model';

interface TaskEstimation {
  title: string;
  estimated: number;
  actual: number;
  diff: number;
  diffPct: number;
  isOver: boolean;
  estWidth?: any; 
  actWidth?: any; 
}

@Component({
  selector: 'app-time-estimation',
  imports: [CommonModule],
  templateUrl: './time-estimation.component.html',
  styleUrl: './time-estimation.component.css'
})
export class TimeEstimationComponent {
  @Input() dashboardData: FetchMatricsResponse | null = null;

  totalEstimated = 0;
  totalActual    = 0;
  diffPct        = 0;
  isOver         = false;
  taskBreakdown: TaskEstimation[] = [];

  readonly CHART_WIDTH = 400;
  readonly BAR_HEIGHT  = 16;
  readonly BAR_GAP     = 10;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dashboardData'] && this.dashboardData) {
      this.buildEstimation();
    }
  }

  buildEstimation(): void {
    const completed = this.dashboardData?.data?.details?.completedTasks ?? [];
    const pending   = this.dashboardData?.data?.details?.pendingTasks   ?? [];
    const allTasks  = [...completed, ...pending];

    // ✅ Filter tasks that have both estimated and actual minutes
    const validTasks = allTasks.filter((t: Task) =>
      t.estimated_minutes > 0 && t.actual_minutes > 0
    );

    this.totalEstimated = validTasks.reduce((s, t: Task) => s + t.estimated_minutes, 0);
    this.totalActual    = validTasks.reduce((s, t: Task) => s + t.actual_minutes, 0);

    if (this.totalEstimated === 0) return;

    const diff     = this.totalActual - this.totalEstimated;
    this.diffPct   = Math.round(Math.abs(diff) / this.totalEstimated * 100);
    this.isOver    = this.totalActual > this.totalEstimated;

    // ✅ Per-task breakdown
    const maxVal = Math.max(...validTasks.map((t: Task) =>
      Math.max(t.estimated_minutes, t.actual_minutes)
    ), 1);

    this.taskBreakdown = validTasks.slice(0, 3).map((t: Task) => {
      const d   = t.actual_minutes - t.estimated_minutes;
      const pct = Math.round(Math.abs(d) / Math.max(t.estimated_minutes, 1) * 100);
      return {
        title:     t.title,
        estimated: t.estimated_minutes,
        actual:    t.actual_minutes,
        diff:      d,
        diffPct:   pct,
        isOver:    d > 0,
        estWidth:  Math.round((t.estimated_minutes / maxVal) * 100),
        actWidth:  Math.round((t.actual_minutes    / maxVal) * 100),
      } as any;
    });
  }

  get insightMessage(): string {
    if (!this.isOver) return 'Great! You are completing tasks faster than estimated.';
    if (this.diffPct > 50) return 'You are significantly underestimating. Break tasks into smaller parts.';
    if (this.diffPct > 20) return 'Try breaking tasks into smaller parts.';
    return 'Slight overrun — you are close to your estimates!';
  }

  formatMins(mins: number): string {
    if (mins >= 60) return `${Math.floor(mins / 60)}h ${mins % 60}m`;
    return `${mins}m`;
  }
}
