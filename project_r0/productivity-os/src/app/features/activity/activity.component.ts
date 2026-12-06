import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil, finalize } from 'rxjs';
import { ActivityService } from './activity.service';
import {ActivityLog, ActivityFilters} from '../../core/models/activity.model';
import {
  formatDate,
  formatDateKey,
  getTodayKey,
  getLast30RangeKeys,
  dateKeyToDate
} from '../../core/shared/timezone';
interface DayGroup {
  label:    string;
  date:     string;
  fullDate: string;
  items:    ActivityLog[];
}

@Component({
  selector:    'app-activity',
  standalone:  true,
  imports:     [CommonModule, FormsModule],
  templateUrl: './activity.component.html',
  styleUrl:    './activity.component.scss',
  providers:   [],
})
export class ActivityComponent implements OnInit, OnDestroy {
  private readonly svc      = inject(ActivityService);
  private readonly destroy$ = new Subject<void>();
  private readonly search$  = new Subject<string>();

  // ── State ──────────────────────────────────────────────────
  isLoading  = false;
  allLogs:   ActivityLog[] = [];
  dayGroups: DayGroup[]    = [];

  // Pagination
  currentPage = 1;
  limit       = 10;
  totalItems  = 0;
  totalPages  = 1;

  // Filters
  selectedType  = 'all';
  searchQuery   = '';
  fromDate      = '';
  toDate        = '';
  showDatePicker = false;
  dateRangeDisplay = 'Last 30 days';

  readonly typeOptions = [
    { value: 'all',   label: 'All activities'   },
    { value: 'FOCUS', label: 'Focus sessions'   },
    { value: 'TASK',  label: 'Tasks'            },
    { value: 'NOTE',  label: 'Notes'            },
  ];

  readonly quickRanges = [
    { label: 'Today',        fn: () => this.setToday()     },
    { label: 'Yesterday',    fn: () => this.setYesterday() },
    { label: 'Last 7 days',  fn: () => this.setLast7()    },
    { label: 'Last 30 days', fn: () => this.setLast30()   },
  ];

  // Chart — last 7 days
  chartDays: { label: string; sessions: number; duration: number; maxSessions: number; maxDuration: number }[] = [];

  // Heatmap — 12 weeks
  heatmapColumns: number[][] = [];
  readonly heatLevelArray    = [0, 1, 2, 3, 4];

  // Stats
  stats = {
    tasksCompleted: 0,
    totalFocusMin:  0,
    focusDisplay:   '—',
    activeDays:     0,
    streak:         0,
  };

  // Export
  isExporting = false;

  ngOnInit(): void {
    this.setLast30(); // sets dates + loads

    this.search$.pipe(
      debounceTime(350),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => { this.currentPage = 1; this.loadLogs(); });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── API call ───────────────────────────────────────────────
  loadLogs(): void {
    this.isLoading = true;
    const filters: ActivityFilters = {
      page:     this.currentPage,
      limit:    this.limit,
      fromDate: this.fromDate  || undefined,
      toDate:   this.toDate    || undefined,
      type:     this.selectedType !== 'all' ? this.selectedType : undefined,
      search:   this.searchQuery.trim()     || undefined,
    };

    this.svc.getActivityLog(filters)
      .pipe(finalize(() => this.isLoading = false), takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.allLogs    = res.data ?? [];
          this.totalItems = res.pagination?.totalItems ?? res.count ?? 0;
          this.totalPages = res.pagination?.totalPages ?? 1;
          this.currentPage = res.pagination?.page ?? this.currentPage;

          this.buildDayGroups();
          this.buildChart();
          this.buildHeatmap();
          this.computeStats();
        },
        error: () => {
          this.allLogs   = [];
          this.dayGroups = [];
        }
      });
  }

  // ── Day grouping ───────────────────────────────────────────
  private buildDayGroups(): void {
    const map = new Map<string, ActivityLog[]>();

    for (const log of this.allLogs) {
      const key = formatDateKey(log.timestamp);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(log);
    }

    const todayKey     = getTodayKey();
    const yesterdayKey = formatDateKey(new Date(Date.now() - 864e5));

    this.dayGroups = [...map.entries()]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, items]) => ({
        date,
        items,
        fullDate: formatDate(dateKeyToDate(date), {   // ✅ pass Date not string
          day: 'numeric', month: 'long', year: 'numeric'
        }),
        label: date === todayKey     ? 'Today'
            : date === yesterdayKey ? 'Yesterday'
            : formatDate(dateKeyToDate(date), {       // ✅ human label
                weekday: 'long', day: 'numeric', month: 'long'
              }),
      }));
  }

  // ── Chart: last 7 days, focus sessions + total focus minutes ─
  private buildChart(): void {
    const days: string[] = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setUTCDate(now.getUTCDate() - i);
      days.push(formatDateKey(d));   // ✅ timezone-aware key
    }

    const rows = days.map(day => {
      const dayLogs  = this.allLogs.filter(l => formatDateKey(l.timestamp) === day); // ✅ compare keys
      const sessions = dayLogs.filter(l =>
        l.action === 'STOP_SESSION'
      ).length;
      const duration = dayLogs
        .filter(l => l.action === 'STOP_SESSION')
        .reduce((sum, l) => sum + (l.metadata?.duration ?? 0), 0);

      return {
        label:       formatDate(dateKeyToDate(day), { weekday: 'short' }),
        sessions,
        duration,
        maxSessions: 0,
        maxDuration: 0,
      };
    });

    const maxSessions = Math.max(...rows.map(r => r.sessions), 1);
    const maxDuration = Math.max(...rows.map(r => r.duration), 1);

    this.chartDays = rows.map(r => ({ ...r, maxSessions, maxDuration }));
  }

  sessionPct(r: typeof this.chartDays[0]): number {
    return Math.min((r.sessions / r.maxSessions) * 100, 100);
  }

  durationPct(r: typeof this.chartDays[0]): number {
    return Math.min((r.duration / r.maxDuration) * 100, 100);
  }

  // ── Heatmap: 12 weeks ──────────────────────────────────────
  private buildHeatmap(): void {
    const countMap = new Map<string, number>();
    for (const log of this.allLogs) {
      if (log.action !== 'STOP_SESSION') continue;
      const key = formatDateKey(log.timestamp);
      countMap.set(key, (countMap.get(key) ?? 0) + 1);
    }

    const max  = Math.max(...countMap.values(), 1);
    const cols: number[][] = [];
    const now  = new Date();

    for (let w = 11; w >= 0; w--) {
      const col: number[] = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(now);
        date.setUTCDate(now.getUTCDate() - w * 7 - (6 - d)); // ✅ UTC
        const key   = formatDateKey(date);                     // ✅ tz-aware
        const count = countMap.get(key) ?? 0;
        col.push(count === 0 ? 0 : Math.ceil((count / max) * 4));
      }
      cols.push(col);
    }
    this.heatmapColumns = cols;
  }

  // ── Stats ──────────────────────────────────────────────────
  private computeStats(): void {
    this.stats.tasksCompleted = this.allLogs.filter(l =>
      l.action === 'TASK_COMPLETED' || l.entity_type === 'TASK'
    ).length;

    const totalSec = this.allLogs
      .filter(l => l.action === 'STOP_SESSION' && l.metadata?.duration)
      .reduce((sum, l) => sum + (l.metadata!.duration ?? 0), 0);

    const totalMin = Math.round(totalSec / 60);
    this.stats.totalFocusMin = totalMin;
    this.stats.focusDisplay  = totalMin >= 60
      ? `${Math.floor(totalMin / 60)}h ${totalMin % 60}m`
      : `${totalMin}m`;

    // ✅ use formatDateKey — respects user timezone
    this.stats.activeDays = new Set(
      this.allLogs.map(l => formatDateKey(l.timestamp))
    ).size;

    this.stats.streak = this.computeStreak();
  }

  private computeStreak(): number {
    const activeDates = new Set(
      this.allLogs.map(l => formatDateKey(l.timestamp)) // ✅
    );
    let streak = 0;
    const date  = new Date();
    while (activeDates.has(formatDateKey(date))) {       // ✅
      streak++;
      date.setUTCDate(date.getUTCDate() - 1);            // ✅ UTC step back
    }
    return streak;
  }
  // ── Filters ────────────────────────────────────────────────
  onTypeChange():  void { this.currentPage = 1; this.loadLogs(); }
  onSearchInput(): void { this.search$.next(this.searchQuery); }

  // ── Pagination ─────────────────────────────────────────────
  get pageNumbers(): number[] {
    const start = Math.max(1, Math.min(this.currentPage - 2, this.totalPages - 4));
    const end   = Math.min(this.totalPages, start + 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  get paginationSummary(): string {
    const start = (this.currentPage - 1) * this.limit + 1;
    const end   = Math.min(this.currentPage * this.limit, this.totalItems);
    return `${start}–${end} of ${this.totalItems}`;
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) return;
    this.currentPage = page;
    this.loadLogs();
  }

  // ── Date range ─────────────────────────────────────────────
  private applyRange(from: Date, to: Date): void {
    this.fromDate        = this.fmtDate(from);
    this.toDate          = this.fmtDate(to);
    this.dateRangeDisplay = `${this.fmt(from)} – ${this.fmt(to)}`;
    this.showDatePicker  = false;
    this.currentPage     = 1;
    this.loadLogs();
  }

  setToday():     void { const t = new Date(); this.applyRange(t, t); }
  setYesterday(): void { const y = new Date(Date.now()-864e5); this.applyRange(y,y); }
  setLast7():     void {
    const to = new Date(), from = new Date();
    from.setDate(to.getDate()-6); this.applyRange(from, to);
  }
  setLast30(): void {
    const to = new Date(), from = new Date();
    from.setDate(to.getDate()-29); this.applyRange(from, to);
  }

  onCustomDateChange(): void {
    if (this.fromDate && this.toDate) {
      this.dateRangeDisplay =
        `${this.fmt(new Date(this.fromDate))} – ${this.fmt(new Date(this.toDate))}`;
      this.currentPage = 1;
      this.loadLogs();
    }
  }

  clearDateRange(): void {
    this.fromDate = '';
    this.toDate   = '';
    this.dateRangeDisplay = 'All Dates';
    this.showDatePicker   = false;
    this.currentPage      = 1;
    this.loadLogs();
  }

  // ── Export ─────────────────────────────────────────────────
  exportActivity(): void {
    this.isExporting = true;

    // Build CSV from loaded logs
    const headers = ['ID', 'Type', 'Action', 'Timestamp', 'Duration (sec)', 'Task ID', 'Mode'];
    const rows = this.allLogs.map(l => [
      l.id,
      l.entity_type,
      l.action,
      l.timestamp,
      l.metadata?.duration ?? '',
      l.metadata?.taskId   ?? '',
      l.metadata?.mode     ?? '',
    ]);

    const csv = [headers, ...rows]
      .map(r => r.map(v => `"${v}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `activity-${this.fromDate || 'all'}-to-${this.toDate || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    this.isExporting = false;
  }

  // ── UI helpers ─────────────────────────────────────────────
  getIconClass(log: ActivityLog): string {
    if (log.entity_type === 'FOCUS' || log.action === 'START_SESSION') return 'focus-icon';
    if (log.action === 'STOP_SESSION')  return 'focus-icon';
    if (log.entity_type === 'TASK')     return 'task-icon';
    if (log.entity_type === 'NOTE')     return 'note-icon';
    return 'focus-icon';
  }

  getIconSymbol(log: ActivityLog): string {
    if (log.action === 'START_SESSION') return '▶';
    if (log.action === 'STOP_SESSION')  return '◷';
    if (log.entity_type === 'TASK')     return '✓';
    if (log.entity_type === 'NOTE')     return '✎';
    return '•';
  }

  getEventTitle(log: ActivityLog): string {
    const map: Record<string, string> = {
      START_SESSION:    'Focus session started',
      STOP_SESSION:     'Focus session completed',
      TASK_CREATED:     'Task created',
      TASK_COMPLETED:   'Task completed',
      NOTE_CREATED:     'Note created',
      NOTE_UPDATED:     'Note updated',
    };
    return map[log.action] ?? log.action.replace(/_/g, ' ').toLowerCase()
      .replace(/^\w/, (c: any) => c.toUpperCase());
  }

  getDescription(log: ActivityLog): string {
    if (log.action === 'STOP_SESSION' && log.metadata?.duration) {
      const min = Math.round((log.metadata.duration) / 60);
      const mode = log.metadata.mode
        ? ` · ${log.metadata.mode.replace(/([A-Z])/g, ' $1').trim()}`
        : '';
      return `${min > 0 ? min + ' min session' : log.metadata.duration + 's session'}${mode}`;
    }
    if (log.action === 'START_SESSION' && log.metadata?.mode) {
      return `Mode: ${log.metadata.mode.replace(/([A-Z])/g, ' $1').trim()}`;
    }
    return `Entity #${log.entity_id}`;
  }

  getTagClass(log: ActivityLog): string {
    if (log.entity_type === 'FOCUS' || log.action.includes('SESSION')) return 'focus-tag';
    if (log.entity_type === 'TASK') return 'task-tag';
    if (log.entity_type === 'NOTE') return 'note-tag';
    return '';
  }

  getTagLabel(log: ActivityLog): string {
    if (log.action.includes('SESSION')) return 'Focus';
    if (log.entity_type === 'TASK') return 'Task';
    if (log.entity_type === 'NOTE') return 'Note';
    return log.entity_type;
  }

  formatTime(ts: string): string {
    return formatDate(ts, {
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  formatDuration(sec?: number): string {
    if (!sec) return '';
    const min = Math.round(sec / 60);
    return min >= 60
      ? `${Math.floor(min/60)}h ${min%60}m`
      : `${min}m`;
  }

  private fmtDate(d: Date): string {
    return formatDateKey(d);
  }
  private fmt(d: Date): string {
    return formatDate(d, { day: 'numeric', month: 'short', year: 'numeric' }); // ✅ "29 Nov 2026"
  }
}