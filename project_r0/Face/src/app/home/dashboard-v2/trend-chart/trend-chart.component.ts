import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FetchMatricsResponse, Task } from '../../home.model';
import { ChartStateComponent } from '../../chart-state/chart-state.component';
import { MatIconModule } from '@angular/material/icon';

interface TrendPoint {
  day: string;
  value: number;
  x: number;
  y: number;
  showLabel: boolean;               
  hasData: boolean;                 
}
@Component({
  selector: 'app-trend-chart',
  imports: [CommonModule,MatIconModule,FormsModule],
  templateUrl: './trend-chart.component.html',
  styleUrl: './trend-chart.component.css'
})
export class TrendChartComponent {
   @Input() dashboardData: FetchMatricsResponse | null = null;

  trendPoints: TrendPoint[] = [];

  readonly CHART_WIDTH  = 500;
  readonly CHART_HEIGHT = 110;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dashboardData'] && this.dashboardData) {
      this.buildTrendChart(this.selectedTrend);
    }
  }

  selectedTrend = 'Last 7 Days';
  trendOptions  = ['Last 7 Days', 'Last 30 Days', 'Custom'];

  // ✅ Custom date range
  customFrom = '';
  customTo   = '';
  showCustom = false;

  onTrendChange(value: string): void {
    if (value === 'Custom') {
      this.showCustom = true;    // ✅ show date pickers
      return;                    // ✅ don't build chart yet
    }
    this.showCustom = false;
    this.buildTrendChart(value);
  }

  applyCustomRange(): void {
    if (!this.customFrom || !this.customTo) return;
    this.buildTrendChart('Custom');
    this.showCustom = false;     // ✅ hide after applying (optional)
  }

  buildTrendChart(period: string): void {
    const completedTasks = this.dashboardData?.data?.details?.completedTasks ?? [];

    const countByDate = new Map<string, number>();
    completedTasks.forEach((task: Task) => {
      const d   = new Date(task.updated_at);
      const key = this.dateKey(d);
      countByDate.set(key, (countByDate.get(key) || 0) + 1);
    });

    // ✅ Build days based on period
    const days: { key: string; label: string; showLabel: boolean }[] = [];

    if (period === 'Custom' && this.customFrom && this.customTo) {
      const from = new Date(this.customFrom);
      const to   = new Date(this.customTo);
      const diff = Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));

      for (let i = 0; i <= diff; i++) {
        const date = new Date(from);
        date.setDate(from.getDate() + i);
        days.push({
          key:  this.dateKey(date),
          label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          showLabel: diff <= 7 ? true : i % Math.ceil(diff / 7) === 0
        });
      }
    } else {
      const dayCount = period === 'Last 30 Days' ? 30 : 7;
      for (let i = dayCount - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push({
          key:  this.dateKey(date),
          label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          showLabel: dayCount === 7 ? true : i % 5 === 0
        });
      }
    }

    const values   = days.map(d => countByDate.get(d.key) || 0);
    const maxValue = Math.max(...values, 1);
    const MIN_Y    = 15;

    this.trendPoints = days.map((d, i) => {
      const value = countByDate.get(d.key) || 0;
      const x = Math.round((i / Math.max(days.length - 1, 1)) * this.CHART_WIDTH);
      const y = Math.round(this.CHART_HEIGHT - MIN_Y - ((value / maxValue) * (this.CHART_HEIGHT - MIN_Y - 10)));
      return { day: d.label, value, x, y, showLabel: d.showLabel, hasData: value > 0 };
    });
  }

  // ✅ Smooth bezier line
  get linePath(): string {
    if (this.trendPoints.length < 2) return '';
    let d = `M${this.trendPoints[0].x},${this.trendPoints[0].y}`;
    for (let i = 1; i < this.trendPoints.length; i++) {
      const prev = this.trendPoints[i - 1];
      const curr = this.trendPoints[i];
      const cpX  = (prev.x + curr.x) / 2;
      d += ` C${cpX},${prev.y} ${cpX},${curr.y} ${curr.x},${curr.y}`;
    }
    return d;
  }

  // ✅ Fill area under line
  get fillPath(): string {
    if (!this.trendPoints.length) return '';
    const last = this.trendPoints[this.trendPoints.length - 1];
    return `${this.linePath} L${last.x},${this.CHART_HEIGHT} L0,${this.CHART_HEIGHT} Z`;
  }

  // ✅ Trend % vs previous period
  get trendPct(): string {
    const tasks   = this.dashboardData?.data?.details?.completedTasks ?? [];
    const now     = new Date();
    const last7   = new Date(); last7.setDate(now.getDate() - 7);
    const prev7   = new Date(); prev7.setDate(now.getDate() - 14);

    const thisWeek = tasks.filter((t: Task) =>
      new Date(t.updated_at) >= last7
    ).length;

    const prevWeek = tasks.filter((t: Task) => {
      const d = new Date(t.updated_at);
      return d >= prev7 && d < last7;
    }).length;

    if (prevWeek === 0) return thisWeek > 0 ? '+100%' : '0%';
    const pct = Math.round(((thisWeek - prevWeek) / prevWeek) * 100);
    return pct >= 0 ? `+${pct}%` : `${pct}%`;
  }

  get trendIsUp(): boolean { return this.trendPct.startsWith('+'); }
  private dateKey(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  }
}
