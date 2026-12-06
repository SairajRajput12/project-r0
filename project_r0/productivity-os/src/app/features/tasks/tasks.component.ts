import { CommonModule } from '@angular/common';
import { Component, inject, OnInit,OnDestroy } from '@angular/core';
import { taskService } from './tasks.service';
import { TaskModel, taskResponseModel } from '../../core/models/task.model';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { HttpClient,HttpErrorResponse,HttpParams } from '@angular/common/http';
import { debounceTime, distinctUntilChanged, takeUntil, switchMap } from 'rxjs/operators';
import { ToasterService } from '../../shared/services/toaster.service';
import { Router, RouterLink } from '@angular/router';
import { dateKeyToDate, formatDate, formatDateKey, getLast30RangeKeys, getMonthRangeKeys, getTodayKey, getWeekRangeKeys } from '../../core/shared/timezone';
@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule,RouterLink],
  providers: [taskService],
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.scss'
})
export class TasksComponent implements OnInit, OnDestroy {
  private readonly taskService = inject(taskService);
  tasks: TaskModel[] = [];
  todayTasks: TaskModel[] = [];
  upcomingTasks: TaskModel[] = [];
  laterTasks: TaskModel[] = [];
  private destroy$ = new Subject<void>();
  filters!: FormGroup;
  currentPage = 1;
  limit = 10;
  totalTasks = 0;
  isLoading = false;

  showDatePicker = false;
  dateRangeDisplay = 'All Dates';

  readonly limitOptions = [10, 25, 50];
  readonly quickRanges = [
    { label: 'Today', fn: () => this.setToday() },
    { label: 'This week', fn: () => this.setThisWeek() },
    { label: 'This month', fn: () => this.setThisMonth() },
    { label: 'Last 30 days', fn: () => this.setLast30() },
  ];

  overdueTask: TaskModel[] = [];
  completedTask: TaskModel[] = [];
  filteredTask: TaskModel[] = [];

  // maps matching your <option> labels to actual status/priority values
  private readonly statusMap: Record<string, string> = {
    'Pending': 'PENDING',
    'In Progress': 'IN_PROGRESS',
    'Completed': 'COMPLETED',
    'Overdue': 'OVERDUE' // handled specially below
  };
  private readonly priorityMap: Record<string, number> = {
    'High': 3,
    'Medium': 2,
    'Low': 1
  };

  constructor(private fb: FormBuilder, private toaster: ToasterService,private router: Router) {}

  ngOnInit(): void {
    this.initScreen();
  }

  initScreen(): void {
    this.filters = this.fb.group({
      search: [''],
      status: ['All Status'],
      priority: ['All Priority'],
      category: [''],
      sortBy: ['dueDate'],
      fromDate: [''],
      toDate: [''],
    });

    this.filters.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      takeUntil(this.destroy$)
    ).subscribe((values) => {
      // only fromDate/toDate require a server refetch (pagination-affecting)
      const dateChanged = values.fromDate !== this._lastFromDate || values.toDate !== this._lastToDate;
      this._lastFromDate = values.fromDate;
      this._lastToDate = values.toDate;

      if (dateChanged) {
        this.currentPage = 1;
        this.getTasks(); // refetches from server, then re-applies local filters
      } else {
        this.applyLocalFilters(); // search/status/priority/sort are instant, client-side
      }
    });

    this.getTasks();
  }

  private _lastFromDate = '';
  private _lastToDate = '';

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getTasks(): void {
    this.isLoading = true;
    const f = this.filters?.value;

    let params = new HttpParams()
      .set('page', this.currentPage.toString())
      .set('limit', this.limit.toString());

    if (f.fromDate) params = params.set('fromDate', f.fromDate);
    if (f.toDate)   params = params.set('toDate', f.toDate);

    this.taskService.getTasks(params).subscribe({
      next: (res: taskResponseModel) => {
        this.tasks = res.data.map(t => {
          const plain = this.stripHtml(t.description);
          return { ...t, plainDescription: plain, _search: `${t.title} ${plain}`.toLowerCase() };
        });
        this.totalTasks = res.count;
        this.applyLocalFilters();
        this.isLoading = false;
        this.toaster.success(res?.message || 'Tasks loaded');
      },
      error: (error: HttpErrorResponse) => {
        this.isLoading = false;
        this.toaster.error(error?.error?.message || 'Unable to load tasks!');
      }
    });
  }

  // ── Central client-side filter + sort, then regroup ──────────────
  applyLocalFilters(): void {
    const f        = this.filters.value;
    const q        = (f.search || '').trim().toLowerCase();
    const status   = f.status   || 'All Status';
    const priority = f.priority || 'All Priority';
    const sortBy   = f.sortBy   || 'dueDate';
    const todayKey = getTodayKey();                    // ✅

    let result = this.tasks.filter(t => {
      if (q && !t._search!.includes(q)) return false;

      if (status !== 'All Status') {
        if (status === 'Overdue') {
          const isOverdue = t.duedate &&
            t.status?.toUpperCase() !== 'COMPLETED' &&
            formatDateKey(t.duedate) < todayKey;       // ✅ compare keys
          if (!isOverdue) return false;
        } else {
          if (t.status?.toUpperCase() !== this.statusMap[status]) return false;
        }
      }

      if (priority !== 'All Priority') {
        if (t.priority !== this.priorityMap[priority]) return false;
      }

      return true;
    });

    result = this.sortTasks(result, sortBy);
    this.filteredTask = result;
    this.groupTasks();
  }

  private sortTasks(list: TaskModel[], sortBy: string): TaskModel[] {
    const sorted = [...list];
    switch (sortBy) {
      case 'dueDate':
        return sorted.sort((a, b) => new Date(a.duedate).getTime() - new Date(b.duedate).getTime());
      case 'priority':
        return sorted.sort((a, b) => b.priority - a.priority); // High(3) first
      case 'createdAt':
        return sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      case 'title':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      default:
        return sorted;
    }
  }

  getTotalTasks(): number { return this.totalTasks; }

  getCompletedCount(): number {
    return this.tasks.filter(t => t.status?.toUpperCase() === 'COMPLETED').length;
  }

  getPendingCount(): number {
    return this.tasks.filter(t => t.status?.toUpperCase() !== 'COMPLETED').length;
  }

  getOverdueCount(): number {
    const todayKey = getTodayKey();
    return this.tasks.filter(t =>
      t.duedate &&
      formatDateKey(t.duedate) < todayKey &&           // ✅
      t.status?.toUpperCase() !== 'COMPLETED'
    ).length;
  }

  private formatDate(d: Date): string {
    return d.toISOString().split('T')[0];
  }

  private applyDateRange(from: Date, to: Date): void {
    this.filters?.patchValue({
      fromDate: formatDateKey(from),  // ✅ was this.formatDate()
      toDate:   formatDateKey(to),
    });
    this.updateDateRangeDisplay(from, to);
    this.showDatePicker = false;
  }

  private updateDateRangeDisplay(from: Date, to: Date): void {
    const fmt = (d: Date) => formatDate(d, {
      day: 'numeric', month: 'short', year: 'numeric'
    });

    this.dateRangeDisplay = `${fmt(from)} – ${fmt(to)}`;
  }

  setToday(): void {
    const key   = getTodayKey();
    const today = dateKeyToDate(key);
    this.applyDateRange(today, today);
  }

  setThisWeek(): void {
    const { from, to } = getWeekRangeKeys();
    this.applyDateRange(dateKeyToDate(from), dateKeyToDate(to));
  }

  setThisMonth(): void {
    const { from, to } = getMonthRangeKeys();
    this.applyDateRange(dateKeyToDate(from), dateKeyToDate(to));
  }

  setLast30(): void {
    const { from, to } = getLast30RangeKeys();
    this.applyDateRange(dateKeyToDate(from), dateKeyToDate(to));
  }

  onCustomDateChange(): void {
    const { fromDate, toDate } = this.filters?.value;
    if (fromDate && toDate) {
      // ✅ use dateKeyToDate so noon-UTC avoids off-by-one
      this.updateDateRangeDisplay(
        dateKeyToDate(fromDate),
        dateKeyToDate(toDate)
      );
    }
  }

  clearDateRange(): void {
    this.filters?.patchValue({ fromDate: '', toDate: '' });
    this.dateRangeDisplay = 'All Dates';
    this.showDatePicker = false;
  }

  get totalPages(): number { return Math.ceil(this.totalTasks / this.limit); }

  get pageNumbers(): number[] {
    const total = this.totalPages;
    const range: number[] = [];
    let start = Math.max(1, this.currentPage - 2);
    let end = Math.min(total, start + 4);
    if (end - start < 4) start = Math.max(1, end - 4);
    for (let i = start; i <= end; i++) range.push(i);
    return range;
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) return;
    this.currentPage = page;
    this.getTasks();
  }

  onLimitChange(newLimit: number): void {
    this.limit = newLimit;
    this.currentPage = 1;
    this.getTasks();
  }

  get paginationSummary(): string {
    const start = (this.currentPage - 1) * this.limit + 1;
    const end = Math.min(this.currentPage * this.limit, this.totalTasks);
    return `${start}-${end} of ${this.totalTasks} tasks`;
  }

  private groupTasks(): void {
    const todayKey    = getTodayKey();
    const tomorrowKey = formatDateKey(dateKeyToDate(todayKey) instanceof Date
      ? (() => { const d = dateKeyToDate(todayKey); d.setUTCDate(d.getUTCDate() + 1); return d; })()
      : new Date()
    );
    const nextWeekKey = formatDateKey(
      (() => { const d = dateKeyToDate(todayKey); d.setUTCDate(d.getUTCDate() + 7); return d; })()
    );

    this.overdueTask = this.filteredTask.filter(t =>
      !!t.duedate &&
      t.status?.toUpperCase() !== 'COMPLETED' &&
      formatDateKey(t.duedate) < todayKey              // ✅ compare keys
    );

    this.todayTasks = this.filteredTask.filter(t => {
      if (!t.duedate) return false;
      const k = formatDateKey(t.duedate);
      return k === todayKey;                           // ✅ exactly today
    });

    this.upcomingTasks = this.filteredTask.filter(t => {
      if (!t.duedate) return false;
      const k = formatDateKey(t.duedate);
      return k > todayKey && k < nextWeekKey;          // ✅ tomorrow to 6 days ahead
    });

    this.laterTasks = this.filteredTask.filter(t =>
      !!t.duedate && formatDateKey(t.duedate) >= nextWeekKey  // ✅
    );

    this.completedTask = this.filteredTask.filter(t => t.status === 'COMPLETED');
  }

  getPriorityClass(task: TaskModel): string {
    const p = task.priority;
    if (p > 2) return 'priority-high';
    if (p > 1 && p < 3) return 'priority-medium';
    return 'priority-low';
  }

  getPriorityLabel(task: TaskModel): string {
    return task.priority === 1 ? 'Low' : (task.priority === 2 ? 'Medium' : 'High');
  }

  getDueLabel(task: TaskModel): string {
    if (!task.duedate) return '—';
    return formatDate(task.duedate, {                  // ✅ human label
      day: 'numeric', month: 'short', year: 'numeric'
    });
  }
  
   navigateToTaskDetail(taskId: number): void{
      this.router.navigate(['/panel/task-detail'],{
        state: {taskId: taskId}
      }); 
   }
   private stripHtml(html: string): string {
    const doc = new DOMParser().parseFromString(html || '', 'text/html');
    return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  }
}