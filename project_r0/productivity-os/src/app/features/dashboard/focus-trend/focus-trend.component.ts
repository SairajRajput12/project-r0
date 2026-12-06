import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FocusDataModel } from '../dashboard.model';
import { formatDate, formatDateKey } from '../../../core/shared/timezone';

interface ChartPoint {
  x: number;
  y: number;
  label: string;
  day: string;
  mins: number;
  sessions: number;
  barHeight: number;
}

@Component({
  standalone: true,
  selector: 'app-focus-trend',
  imports: [CommonModule],
  templateUrl: './focus-trend.component.html',
  styleUrls: ['./focus-trend.component.scss']
})
export class FocusTrendComponent implements OnChanges {

  @Input() data: FocusDataModel[] | null = [];

  // ── Chart config ──
  readonly W   = 800;
  readonly H   = 140;
  readonly PAD = 20;

  selectedRange = 14;
  ranges = [
    { label: '7D',  value: 7  },
    { label: '14D', value: 14 },
    { label: '30D', value: 30 },
  ];

  // ── Chart data ──
  points: ChartPoint[] = [];
  linePath  = '';
  fillPath  = '';
  gridLines: { y: number; val: string }[] = [];
  xLabels:   { x: number; label: string; show: boolean }[] = [];
  barWidth  = 8;

  // ── Stats ──
  totalFocusToday = '0m';
  avgPerSession   = '0m';
  sessionCount    = 0;
  streak          = 0;
  totalTrend      = '';
  totalTrendUp    = true;

  // ── Tooltip ──
  tooltip = { visible: false, x: 0, y: 0, day: '', val: '', sess: '' };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.data = Array.isArray(this.data) ? this.data : [];
      this.buildChart();
      this.calcStats();
    }
  }

  // ── Build chart from data ──
  buildChart(): void {
    const source = Array.isArray(this.data) ? this.data : [];
    const days = this.buildDays(this.selectedRange, source);

    if (!days.length) {
      this.points = [];
      this.linePath = '';
      this.fillPath = '';
      this.gridLines = [];
      this.xLabels = [];
      return;
    }

    const normalizedDays = days.map((d) => ({
      ...d,
      mins: d.sessions > 0 && d.mins === 0 ? 1 : d.mins
    }));

    const maxVal = 60;
    const step = (this.W - this.PAD * 2) / Math.max(normalizedDays.length - 1, 1);
    this.barWidth = Math.max(4, step * 0.4);

    this.points = normalizedDays.map((d, i) => {
      const x = this.PAD + i * step;
      const useMins = Math.min(d.mins, maxVal);
      const y = this.H - this.PAD - ((useMins / maxVal) * (this.H - this.PAD * 2));
      const bh = Math.max(4, this.H - this.PAD - y);
      return { x: Math.round(x), y: Math.round(y), label: d.label, day: d.day, mins: d.mins, sessions: d.sessions, barHeight: bh };
    });

    this.linePath = this.buildLinePath();
    const last = this.points[this.points.length - 1];
    this.fillPath = `${this.linePath} L${last.x},${this.H - this.PAD} L${this.points[0].x},${this.H - this.PAD} Z`;

    this.gridLines = Array.from({ length: 5 }, (_, i) => {
      const value = Math.round(maxVal * (1 - i / 4));
      const label = value >= 60 ? '1h' : value === 0 ? '0m' : `${value}m`;
      return {
        y: this.PAD + (i / 4) * (this.H - this.PAD * 2),
        val: label
      };
    });

    const showEvery = days.length <= 7 ? 1 : days.length <= 14 ? 2 : 3;
    this.xLabels = this.points.map((p, i) => ({
      x: p.x,
      label: p.label,
      show: i % showEvery === 0 || i === this.points.length - 1
    }));
  }

  // ── Group API data by date ──
  private buildDays(count: number, source: FocusDataModel[]): { label: string; day: string; mins: number; sessions: number }[] {
    // ✅ Use UTC arithmetic to avoid DST shifts
    const now      = new Date();
    const endKey   = formatDateKey(now);
    const startDate = new Date(now);
    startDate.setUTCDate(now.getUTCDate() - (count - 1));
    const startKey = formatDateKey(startDate);

    const countByDate = new Map<string, { seconds: number; sessions: number }>();

    source.forEach((session: FocusDataModel) => {
      const sessionDate = new Date(session.startTime);
      if (Number.isNaN(sessionDate.getTime())) return;

      const key = formatDateKey(sessionDate);  // ✅ timezone-aware
      if (key < startKey || key > endKey) return;

      const seconds  = this.getSessionDurationSeconds(session);
      const existing = countByDate.get(key) ?? { seconds: 0, sessions: 0 };
      countByDate.set(key, {
        seconds:  existing.seconds  + seconds,
        sessions: existing.sessions + 1,
      });
    });

    return Array.from({ length: count }, (_, i) => {
      const d = new Date(startDate);
      d.setUTCDate(startDate.getUTCDate() + i);  // ✅ UTC step
      const key = formatDateKey(d);
      const val = countByDate.get(key) ?? { seconds: 0, sessions: 0 };
      return {
        label:    formatDate(d, { month: 'short', day: 'numeric' }),
        day:      formatDate(d, { weekday: 'short' }),
        mins:     val.seconds / 60,
        sessions: val.sessions,
      };
    });
  }

  // ── Stats ──
  calcStats(): void {
    const source   = Array.isArray(this.data) ? this.data : [];

    // ✅ Use formatDateKey for timezone-aware today/yesterday
    const todayKey     = formatDateKey(new Date());
    const yesterdayDate = new Date();
    yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
    const yesterdayKey = formatDateKey(yesterdayDate);

    const todaysSessions = source.filter(s => {
      const d = new Date(s.startTime);
      return !Number.isNaN(d.getTime()) && formatDateKey(d) === todayKey;
    });

    const yesterdaysSessions = source.filter(s => {
      const d = new Date(s.startTime);
      return !Number.isNaN(d.getTime()) && formatDateKey(d) === yesterdayKey;
    });

    const totalSeconds = todaysSessions.reduce(
      (sum, s) => sum + this.getSessionDurationSeconds(s), 0
    );
    const totalMins = totalSeconds / 60;

    this.totalFocusToday = this.fmtMins(totalMins);
    this.sessionCount    = todaysSessions.length;
    this.avgPerSession   = this.sessionCount > 0
      ? this.fmtSeconds(Math.round(totalSeconds / this.sessionCount))
      : '0m';

    // ✅ Streak — use formatDateKey + UTC step back
    let streak = 0;
    const uniqueDays = new Set(
      source.map(s => formatDateKey(new Date(s.startTime)))
    );
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - i);
      if (uniqueDays.has(formatDateKey(d))) streak++;
      else if (i > 0) break;
    }
    this.streak = streak;

    const previousSeconds = yesterdaysSessions.reduce(
      (sum, s) => sum + this.getSessionDurationSeconds(s), 0
    );
    const previousMins = Math.floor(previousSeconds / 60);

    if (previousMins === 0) {
      this.totalTrend   = totalMins > 0 ? '+100%' : '0%';
      this.totalTrendUp = true;
    } else {
      const pct         = Math.round(((totalMins - previousMins) / previousMins) * 100);
      this.totalTrend   = pct >= 0 ? `+${pct}%` : `${pct}%`;
      this.totalTrendUp = pct >= 0;
    }
  }

  // ── Range change ──
  setRange(r: number): void {
    this.selectedRange = r;
    this.buildChart();
    this.calcStats();
  }

  // ── Tooltip ──
  showTooltip(event: MouseEvent, p: ChartPoint): void {
    const chartRect = (event.currentTarget as Element).closest('svg')?.getBoundingClientRect();
    const x = chartRect ? event.clientX - chartRect.left : p.x + 12;
    const y = chartRect ? event.clientY - chartRect.top : p.y - 60;

    this.tooltip = {
      visible: true,
      x: Math.max(10, Math.min(x + 10, (chartRect?.width ?? 640) - 120)),
      y: Math.max(10, y - 55),
      day: p.label,
      val: this.fmtMins(p.mins) + ' focused',
      sess: `${p.sessions} session${p.sessions !== 1 ? 's' : ''}`
    };
  }
  hideTooltip(): void { this.tooltip.visible = false; }

  // ── Helpers ──
  private buildLinePath(): string {
    if (!this.points.length) return '';
    let d = `M${this.points[0].x},${this.points[0].y}`;
    for (let i = 1; i < this.points.length; i++) {
      const cp = (this.points[i].x + this.points[i-1].x) / 2;
      d += ` C${cp},${this.points[i-1].y} ${cp},${this.points[i].y} ${this.points[i].x},${this.points[i].y}`;
    }
    return d;
  }

  fmtMins(m: number): string {
    return this.fmtSeconds(Math.round((m || 0) * 60));
  }

  fmtSeconds(totalSeconds: number): string {
    const seconds = Math.max(0, Math.floor(totalSeconds || 0));
    if (seconds < 60) return `${seconds}s`;

    const minutes = Math.floor(seconds / 60);
    const remainderSeconds = seconds % 60;
    if (remainderSeconds === 0) return `${minutes}m`;
    if (minutes < 60) return `${minutes}m ${remainderSeconds}s`;

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m ${remainderSeconds}s`;
  }

  // private getSessionDurationSeconds(session: FocusDataModel): number {
  //   const raw = Number(session?.duration ?? 0);
  //   if (Number.isFinite(raw) && raw > 0) {
  //     return raw;
  //   }

  //   const start = new Date(session?.startTime ?? '').getTime();
  //   const end = session?.endTime ? new Date(session.endTime).getTime() : Date.now();
  //   if (!Number.isFinite(start)) {
  //     return 0;
  //   }

  //   return Math.max(0, Math.floor((end - start) / 1000));
  // }

  private getSessionDurationSeconds(session: FocusDataModel): number {
    const rawValue = session?.duration;
    const raw = Number(rawValue ?? 0);
    if (Number.isFinite(raw) && raw > 0) {
      return raw;
    }

    if (typeof rawValue === 'string') {
      const trimmed = rawValue.trim();
      const numeric = Number(trimmed);
      if (Number.isFinite(numeric) && numeric > 0) {
        return numeric;
      }

      const match = trimmed.match(/(\d+)\s*(hr|hrs|h|hour|hours|min|mins|m|minute|minutes|sec|secs|s|second|seconds)?/gi);
      if (match) {
        const totalSeconds = match.reduce((sum: number, token: string) => {
          const t = token.trim();
          const num = Number(t.replace(/[^0-9]/g, ''));
          const unit = t.replace(/[0-9\s]/g, '').toLowerCase();
          if (!Number.isFinite(num)) return sum;
          if (['hr', 'hrs', 'h', 'hour', 'hours'].includes(unit)) return sum + num * 3600;
          if (['min', 'mins', 'm', 'minute', 'minutes'].includes(unit)) return sum + num * 60;
          if (['sec', 'secs', 's', 'second', 'seconds', ''].includes(unit)) return sum + num;
          return sum;
        }, 0);
        if (totalSeconds > 0) return totalSeconds;
      }
    }

    const start = new Date(session?.startTime ?? '').getTime();
    const end = session?.endTime ? new Date(session.endTime).getTime() : Date.now();
    if (!Number.isFinite(start)) {
      return 0;
    }
    return Math.max(0, Math.floor((end - start) / 1000));
  }

  private getSelectedRangeSessions(source: FocusDataModel[], days: number): FocusDataModel[] {
    if (!source.length) return [];
    const now      = new Date();
    const endKey   = formatDateKey(now);
    const start    = new Date(now);
    start.setUTCDate(now.getUTCDate() - (days - 1));  // ✅ UTC
    const startKey = formatDateKey(start);
    return source.filter(s => {
      const d = new Date(s.startTime);
      if (Number.isNaN(d.getTime())) return false;
      const k = formatDateKey(d);
      return k >= startKey && k <= endKey;
    });
  }

  private getPreviousRangeSessions(source: FocusDataModel[], days: number): FocusDataModel[] {
    if (!source.length) return [];
    const end   = new Date();
    end.setUTCDate(end.getUTCDate() - 1);              // ✅ UTC yesterday
    const start = new Date(end);
    start.setUTCDate(end.getUTCDate() - days + 1);
    const startKey = formatDateKey(start);
    const endKey   = formatDateKey(end);
    return source.filter(s => {
      const d = new Date(s.startTime);
      if (Number.isNaN(d.getTime())) return false;
      const k = formatDateKey(d);
      return k >= startKey && k <= endKey;
    });
  }

  // private dateKey(d: Date): string {
  //   const y = d.getFullYear();
  //   const m = String(d.getMonth() + 1).padStart(2, '0');
  //   const day = String(d.getDate()).padStart(2, '0');
  //   return `${y}-${m}-${day}`;
  // }

}