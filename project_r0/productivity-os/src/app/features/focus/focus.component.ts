import { Component, computed, effect,HostListener, inject, signal, untracked } from '@angular/core';
import type { Signal, WritableSignal } from '@angular/core';
import { focusService } from './focus.service';
import type { ActivityResponse, FocusResponse, StartFocusResponse } from './focus.model';
import { ToasterService } from '../../shared/services/toaster.service';
import { HttpParams, type HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { taskService } from '../tasks/tasks.service';
import type { TaskModel, taskResponseModel } from '../../core/models/task.model';
import { finalize, switchMap, forkJoin, Observable } from 'rxjs';
type FocusMode = 'pomodro' | 'deepWork' | 'custom';
type PriorityFilter = 'all' | 'high' | 'medium' | 'low';
import { Router } from '@angular/router';
import { dateKeyToDate, formatDate, formatDateKey } from '../../core/shared/timezone';
@Component({
  selector: 'app-focus',
  imports: [],
  templateUrl: './focus.component.html',
  styleUrl: './focus.component.scss'
})
export class FocusComponent {
  focusService = inject(focusService);
  toaster = inject(ToasterService);
  taskService = inject(taskService);

  focusSessions: WritableSignal<FocusResponse | null> = signal(null);
  private activityFocusMode: WritableSignal<FocusMode | null> = signal(null);

  tasks: WritableSignal<TaskModel[]> = signal([]);
  searchQuery: WritableSignal<string> = signal('');
  selectedTask: WritableSignal<TaskModel | null> = signal(null);

  activeFocusSession = computed(() =>
    this.focusSessions()?.data.find((session) => session.endTime === null) ?? null
  );

  hasActiveSession: Signal<boolean> = computed(() => this.activeFocusSession() !== null);

  currentFocusMode: Signal<FocusMode> = computed(() => {
    if (!this.hasActiveSession()) {
      return this.selectedMode();
    }
    return this.activityFocusMode() ?? 'custom';
  });

  modeLabel = computed(() => {
    const mode = this.currentFocusMode();
    if (mode === 'pomodro') return 'Pomodoro';
    if (mode === 'deepWork') return 'Deep Work';
    return 'Custom';
  });

  modeIcon = computed(() => {
    const mode = this.currentFocusMode();
    if (mode === 'pomodro') return '🍅';
    if (mode === 'deepWork') return '💻';
    return '⚙';
  });

  timerLabel = computed(() => {
    const mode = this.currentFocusMode();
  
    if (mode === 'pomodro') {
      const minutes = this.focusMetadata().pomodoroDuration;
      return `${minutes}:00`;
    }
  
    if (mode === 'deepWork') return '60:00';
    return this.formatElapsedTime(this.activeFocusSession()?.startTime);
  });

  private fetchedActivityForActiveSession = false;
  selectedDate = signal<string>(formatDateKey(new Date()));
  timer: Signal<number> = signal(0); 
  private durations: Record<string, number> = {
    pomodro: 25 * 60,
    deepWork: 60 * 60,
    custom: 30 * 60,   
  };
  readonly circumference = 2 * Math.PI * 105;  

  private now = signal(Date.now());

  totalSeconds = computed(() => this.durations[this.currentFocusMode()] ?? 0);
  selectedMode = signal<FocusMode>('pomodro');
  isBusy = signal(false);
  private router = inject(Router);
  isFullscreen = signal(false);
  isCountUp = computed(() => this.currentFocusMode() === 'custom');

  toggleFullscreen(el: HTMLElement) {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      el.requestFullscreen?.().catch(() => this.toaster.error('Fullscreen is not supported.'));
    }
  }

  @HostListener('document:fullscreenchange')
  onFullscreenChange() {
    this.isFullscreen.set(!!document.fullscreenElement);
  }

  // ---- Priority filter ----
  showFilter = signal(false);
  priorityFilter = signal<PriorityFilter>('all');
  readonly priorityOptions: { value: PriorityFilter; label: string }[] = [
    { value: 'all', label: 'All Priority' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
  ];

  setPriorityFilter(value: PriorityFilter) {
    this.priorityFilter.set(value);
    this.showFilter.set(false);
  }
  elapsedSeconds = computed(() => {
    const session = this.activeFocusSession();
    if (!session) return 0;
    return Math.max(0, Math.floor((this.now() - new Date(session.startTime).getTime()) / 1000));
  });

  timerDisplay = computed(() => {
    const countUp = this.isCountUp();
    const s = countUp ? this.elapsedSeconds() : this.remainingSeconds();
    const h = Math.floor(s / 3600);
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    // ghante sirf custom (count-up) mein, warna Deep Work "60:00" hi dikhe
    return countUp && h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  });

  ringOffset = computed(() => {
    if (this.isCountUp()) return 0;   // custom mein koi target nahi, ring poori rahegi
    const total = this.totalSeconds();
    return total ? this.circumference * (1 - this.remainingSeconds() / total) : 0;
  });

  filterByDate = signal(true);
  isLoadingSessions = signal(true);
  isLoadingTasks = signal(true);

  constructor() {
    effect(() => {
      if (this.hasActiveSession()) {
        if (!this.fetchedActivityForActiveSession) {
          this.fetchedActivityForActiveSession = true;
          // mode abhi start karte waqt set ho chuka hai to overwrite mat karo
          if (untracked(() => this.activityFocusMode()) === null) {
            this.fetchTodayActivity();
          }
        }
      } else {
        this.fetchedActivityForActiveSession = false;
        this.activityFocusMode.set(null);
      }
    });
  }

  ngOnInit() {
    this.durations =  {
      pomodro: (this.focusMetadata().pomodoroDuration) * 60,
      deepWork: 60 * 60,
      custom: 30 * 60
    }
    this.initFocusScreen();
    this.fetchTasks();
  }

  fetchTodayActivity(): void {
    // ❌ was: manual year/month/day join — ignores timezone
    const date = formatDateKey(new Date()); // ✅

    const params = new HttpParams()
      .set('fromDate', date)
      .set('toDate',   date);

    this.focusService.getActivityByUserId(params).subscribe({
      next: (response: ActivityResponse) => {
        if (response.success) {
          this.toaster.success(response.message);
          const focusActivity = response.data.find(
            (activity) => activity.entity_type.includes('FOCUS')
          );
          this.activityFocusMode.set(
            (focusActivity?.metadata?.mode as FocusMode) ?? 'custom'
          );
        }
      },
      error: (error: HttpErrorResponse) => {
        this.toaster.error(
          error?.error?.message || 'An error occurred while fetching today\'s activity.'
        );
      }
    });
  }

  isActiveSessionPresent(): boolean {
    const sessions = this.focusSessions();
    if (!sessions) {
      return false;
    }
    return sessions.data.some((session) => session.endTime === null);
  }

  initFocusScreen(): void {
    this.focusMetadata(); 
    this.fetchFocusSession();
  }

  fetchFocusSession(): void {
    this.focusService.getSessionsViaUserId()
    .pipe(finalize(() => this.isLoadingSessions.set(false))).subscribe({
      next: (data: FocusResponse) => {
        if (data.success) {
          this.toaster.success(data.message);
          this.focusSessions.set(data);
        }
      },
      error: (error: HttpErrorResponse) => {
        this.toaster.error(error?.error?.message || 'An error occurred while fetching focus sessions.');
      }
    });
  }

  fetchTasks(): void {
    const params = new HttpParams()
      .set('page', '1')
      .set('limit', '10');

    this.taskService.getTasks(params)
    .pipe(finalize(() => this.isLoadingTasks.set(false)))
    .subscribe({
      next: (response: taskResponseModel) => {
        if (response.success) {
          let processedres = response.data.map((t) => {
            const plain = this.stripHtml(t.description);
            return { ...t, plainDescription: plain, _search: `${t.title} ${plain}`.toLowerCase() };
          }); 
          this.tasks.set(processedres);
          const firstInProgress = response.data.find(
            (task) => task.status?.toUpperCase() === 'IN_PROGRESS'
          );
          this.selectedTask.set(firstInProgress ?? response.data[0] ?? null);
        }
      },
      error: (error: HttpErrorResponse) => {
        this.toaster.error(error?.error?.message || 'Unable to load tasks.');
      }
    });
  }

  private formatElapsedTime(startTime?: string): string {
    if (!startTime) {
      return '00:00';
    }

    const elapsedSeconds = Math.max(
      0,
      Math.floor((Date.now() - new Date(startTime).getTime()) / 1000)
    );
    const hours = Math.floor(elapsedSeconds / 3600);
    const minutes = Math.floor((elapsedSeconds % 3600) / 60);
    const seconds = elapsedSeconds % 60;

    if (hours > 0) {
      return [hours, minutes, seconds]
        .map((value) => String(value).padStart(2, '0'))
        .join(':');
    }

    return [minutes, seconds]
      .map((value) => String(value).padStart(2, '0'))
      .join(':');
  }

  filteredTasks = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const priority = this.priorityFilter();

    return this.tasks().filter((task) =>
      this.matchesSelectedDate(task) &&
      (priority === 'all' || this.getPriorityClass(task.priority) === priority) &&
      (!query
        || task.title.toLowerCase().includes(query)
        || task.description.toLowerCase().includes(query))
    );
  });

  pendingTasks = computed(() =>
    this.filteredTasks().filter((task) => task.status?.toUpperCase() !== 'COMPLETED')
  );

  completedTasks = computed(() =>
    this.filteredTasks().filter((task) => task.status?.toUpperCase() === 'COMPLETED')
  );

  getPriorityLabel(priority: number): string {
    if (priority === 1) return 'HIGH';
    if (priority === 2) return 'MEDIUM';
    return 'LOW';
  }

  getPriorityClass(priority: number): string {
    if (priority === 1) return 'high';
    if (priority === 2) return 'medium';
    return 'low';
  }

  getStatusLabel(status: string): string {
    if (status?.toUpperCase() === 'IN_PROGRESS') return 'In Progress';
    if (status?.toUpperCase() === 'COMPLETED') return 'Completed';
    return 'Pending';
  }
  private stripHtml(html: string): string {
    const doc = new DOMParser().parseFromString(html || '', 'text/html');
    return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  }
  triggerFocus(): void {
    const active = this.hasActiveSession();
    const taskId = this.selectedTask()?.task_id;

    // task sirf start karte waqt chahiye, stop ke liye nahi
    if (!active && !taskId) {
      this.toaster.info('Kindly select task before starting session.');
      return;
    }

    const mode = this.currentFocusMode();
    const request$ = active
      ? this.focusService.stopFocusSession()
      : this.focusService.startFocusSession(taskId!, mode);

    this.isBusy.set(true);
    request$.pipe(finalize(() => this.isBusy.set(false))).subscribe({
      next: (data: StartFocusResponse) => {
        this.toaster.success(data?.message);
        if (!active) this.activityFocusMode.set(mode);   // timer ko turant sahi duration mile
        this.fetchFocusSession();                        // startTime yahin se aata hai
      },
      error: (error: HttpErrorResponse) => {
        this.toaster.error(error?.error?.message || 'An error occurred while processing the focus session.');
      },
    });
  }

  selectedDateLabel = computed(() =>
    formatDate(dateKeyToDate(this.selectedDate()), {
      weekday: 'long',
      month:   'long',
      day:     'numeric',
    })
  );

  fmtDate(value: string | Date, opts: Intl.DateTimeFormatOptions = {}): string {
    return formatDate(value, {
      day:   '2-digit',
      month: 'short',
      year:  'numeric',
      ...opts,
    });
  }

  onDateChange(value: string) {
    if (!value) return;
    this.selectedDate.set(value);
    this.filterByDate.set(true);   // nayi date chuni to filter wapas on
  }

  remainingSeconds = computed(() => {
    const total = this.totalSeconds();
    const session = this.activeFocusSession();
    if (!this.hasActiveSession() || !session) return total;
    const elapsed = Math.floor((this.now() - new Date(session.startTime).getTime()) / 1000);
    return Math.min(total, Math.max(0, total - elapsed));
  });



  // session active ho tabhi har second tick, warna interval band
  private ticker = effect((onCleanup) => {
    if (!this.hasActiveSession()) return;
    this.now.set(Date.now());   
    const id = setInterval(() => {
      this.now.set(Date.now());
      if (!this.isCountUp() && this.remainingSeconds() === 0) {
        clearInterval(id);
        this.onTimerComplete();
      }
    }, 1000);
    onCleanup(() => clearInterval(id));
  });

  private onTimerComplete() {
    this.toaster.success('Focus session completed!');
    this.triggerFocus();   
  }



  setMode(mode: FocusMode) {
    if (!this.hasActiveSession()) this.selectedMode.set(mode);
  }

  resetTimer(): void {
    const session = this.activeFocusSession();

    if (!session) {
      // idle: sab default pe
      this.selectedMode.set('pomodro');
      this.searchQuery.set('');
      this.priorityFilter.set('all');
      this.selectedTask.set(
        this.tasks().find((t) => t.status?.toUpperCase() === 'IN_PROGRESS') ?? this.tasks()[0] ?? null
      );
      return;
    }

    // active: stop karke same task + mode pe naya session
    const mode = this.currentFocusMode();
    this.isBusy.set(true);
    this.focusService.stopFocusSession().pipe(
      switchMap(() => this.focusService.startFocusSession(session.taskId, mode)),
      finalize(() => this.isBusy.set(false)),
    ).subscribe({
      next: () => {
        this.toaster.success('Focus session restarted.');
        this.activityFocusMode.set(mode);
        this.fetchFocusSession();
      },
      error: (error: HttpErrorResponse) => {
        this.toaster.error(error?.error?.message || 'Unable to restart the focus session.');
        this.fetchFocusSession();   // state sync, kyunki stop ho chuka ho sakta hai
      },
    });
  }

  goToTasks() {
    this.router.navigate(['/panel/tasks']);
  }

  readonly dailyGoalMinutes = 120;   // Focus Score is goal ke against nikalta hai

  private sessionsForSelectedDate = computed(() => {
    const day = this.selectedDate();   // yyyy-MM-dd
    return (this.focusSessions()?.data ?? []).filter(
      (s) => formatDateKey(s.startTime) === day
    );
  });

  focusSeconds = computed(() =>
    this.sessionsForSelectedDate().reduce((sum, s) => {
      if (s.duration) {
        const duration =
          typeof s.duration === 'number'
            ? s.duration
            : Number.parseFloat(s.duration);
        if (Number.isFinite(duration)) return sum + duration;
      }                   // khatam hua session (seconds)
      if (s.endTime === null) {                                   // chal raha session: live elapsed
        return sum + Math.max(0, Math.floor((this.now() - new Date(s.startTime).getTime()) / 1000));
      }
      return sum;
    }, 0)
  );

  focusTimeLabel = computed(() => {
    const totalMinutes = Math.floor(this.focusSeconds() / 60);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  });

  focusScore = computed(() =>
    Math.min(100, Math.round((this.focusSeconds() / 60 / this.dailyGoalMinutes) * 100))
  );

  panelTitle = computed(() => {
    if (!this.filterByDate()) return 'All Tasks';
    const today = formatDateKey(new Date());
    return this.selectedDate() === today ? 'Today\'s Tasks' : 'Tasks for Date';
  });

  private matchesSelectedDate(task: TaskModel): boolean {
    if (!this.filterByDate()) return true;
    if (!task.duedate) return false;
    return formatDateKey(task.duedate) === this.selectedDate();
  }

  private focusMetadata = computed(() => {
    try {
      const metadata = JSON.parse(
        sessionStorage.getItem('userMetadata') ?? '{}'
      );
  
      return {
        pomodoroDuration: metadata.focus?.pomodoroDuration ?? 25,
        shortBreak: metadata.focus?.shortBreak ?? 5,
        longBreak: metadata.focus?.longBreak ?? 15,
        longBreakInterval: metadata.focus?.longBreakInterval ?? 4,
        autoStart: metadata.focus?.autoStart ?? false
      };
    } catch {
      return {
        pomodoroDuration: 25,
        shortBreak: 5,
        longBreak: 15,
        longBreakInterval: 4,
        autoStart: false
      };
    }
  });
}