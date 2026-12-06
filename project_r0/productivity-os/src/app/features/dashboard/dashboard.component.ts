import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { dashboardService } from './dashboard.service';
import { FocusDataModel, FocusPostModel, FocusResponse, MetricDataModel, MetricsResponse, StartFocusResponse, StopFocusResponse } from './dashboard.model';
import { ToasterService } from '../../shared/services/toaster.service';
import { StateCardComponent } from './state-card/state-card.component';
import { HttpErrorResponse } from '@angular/common/http';
import { TaskModel, taskResponseModel } from '../../core/models/task.model';
import { TaskWedgetComponent } from './task-wedget/task-wedget.component';
import { FocusTrendComponent } from './focus-trend/focus-trend.component';
import { SettingsService } from '../settings/settings.service';
import { formatDate, formatDateKey, getTodayKey } from '../../core/shared/timezone';
@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, StateCardComponent, TaskWedgetComponent, FocusTrendComponent],
  providers: [dashboardService, ToasterService],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  private dashboardService = inject(dashboardService);
  private toaster = inject(ToasterService);
  private setting = inject(SettingsService); 
  metricResponse: MetricDataModel | null = null;
  metricData: { key: string | null, value: number | string, caption: string | null, icon: string | null | '', iconColor: string }[] = [];
  focusSessions: FocusDataModel[] | null = null;
  focusTaskGroups: any[] = [];
  taskLookup = new Map<number, TaskModel>();
  hasActiveFocusSession: boolean = false;
  activeSession: any = null;
  activeFocusTaskId: number | null = null;
  taskData: TaskModel[] = [];
  overdueTask: TaskModel[] = [];
  pendingTask: TaskModel[] = [];
  completedTask: TaskModel[] = [];
  selectedTaskId: number | null = null;
  isDashboardLoading = true;
  private loadedRequests = 0;
  private readonly dashboardLoadTargets = 3;

  private markDashboardLoaded(): void {
    this.loadedRequests += 1;
    if (this.loadedRequests >= this.dashboardLoadTargets) {
      this.isDashboardLoading = false;
    }
  }

  ngOnInit() {
    this.setUserApp(); 
    this.fetchMetrics();
    this.fetchFocusSessions();
    this.getTasks();
  }

  setUserApp(): void {
    this.setting.applyMetadata(this.setting.getMetadata()); 
  }

  ngOnDestroy(): void {
    if (this.activeSession) {
      clearInterval(this.activeSession);
      this.activeSession = null;
    }
  }

  buildFocusTaskGroups(): void {
    const grouped = new Map<string, any>();

    (this.focusSessions ?? []).forEach((session) => {
      const startDate = new Date(session.startTime);
      const timezone = sessionStorage.getItem('userTimezone') ?? 'Asia/Kolkata';
      
      startDate.toLocaleDateString(undefined, {
        timeZone: timezone,
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      });
      if (Number.isNaN(startDate.getTime())) return;

      const dateKey = formatDateKey(session.startTime);
      
      const title = formatDate(session.startTime, {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
      const taskId = Number(session.taskId);
      const task = taskId ? this.taskLookup.get(taskId) : null;
      const existing = grouped.get(dateKey) ?? {
        taskId: taskId || null,
        title: title,
        sessionsCount: 0,
        totalSeconds: 0,
        lastSessionAt: null,
        priority: task?.priority ?? 2
      };

      existing.sessionsCount += 1;

      const startTime = startDate.getTime();
      const endTime = session.endTime ? new Date(session.endTime).getTime() : Date.now();
      const elapsedSeconds = session.endTime === null
        ? Math.max(0, Math.floor((Date.now() - startTime) / 1000))
        : Math.max(0, Math.floor((endTime - startTime) / 1000));

      existing.totalSeconds += elapsedSeconds;

      if (!existing.lastSessionAt || new Date(session.startTime).getTime() > new Date(existing.lastSessionAt).getTime()) {
        existing.lastSessionAt = session.startTime;
      }

      grouped.set(dateKey, existing);
    });

    this.focusTaskGroups = [...grouped.values()].sort((a, b) => {
      const aDate = new Date(a.lastSessionAt ?? a.title).getTime();
      const bDate = new Date(b.lastSessionAt ?? b.title).getTime();
      return bDate - aDate;
    });
  }

  startLiveFocusTimer(): void {
    if (this.activeSession) {
      clearInterval(this.activeSession);
      this.activeSession = null;
    }
  
    const activeSession = this.focusSessions?.find((session) => session.endTime === null);
    if (!activeSession) {
      this.hasActiveFocusSession = false;
      this.activeFocusTaskId = null;
      this.buildFocusTaskGroups();
      return;
    }
  
    this.hasActiveFocusSession = true;
    this.activeFocusTaskId = Number(activeSession.taskId);
    const tick = () => {
      const liveSessions = (this.focusSessions ?? []).map((session) => {
        if (session.endTime !== null) return session;
  
        const start = new Date(session.startTime).getTime();
        const now = Date.now();
        const liveSeconds = Math.max(0, Math.floor((now - start) / 1000));
        return {
          ...session,
          duration: liveSeconds
        };
      });
  
      this.focusSessions = liveSessions;
      const activeFocusSession = this.focusSessions?.find((session) => session.endTime === null);
      const baseFocusDuration = Number(this.metricResponse?.focusDuration ?? 0);
      const activeSessionSeconds = activeFocusSession
        ? Math.max(0, Math.floor((Date.now() - new Date(activeFocusSession.startTime).getTime()) / 1000))
        : 0;
      const liveFocusDuration = baseFocusDuration + activeSessionSeconds;
      this.metricData = this.metricData.map((item) =>
        item.key === 'focusDuration' ? { ...item, value: liveFocusDuration } : item
      );

      this.buildFocusTaskGroups();
    };
  
    this.activeSession = setInterval(tick, 1000);
  }

  fetchFocusSessions(): void {
    this.dashboardService.getFocusSessions().subscribe({
      next: (response: FocusResponse) => {
        this.focusSessions = response?.data || [];
        this.hasActiveFocusSession = this.focusSessions?.some((session) => session.endTime === null) ?? false;
        this.buildFocusTaskGroups();
        this.startLiveFocusTimer();
        this.markDashboardLoaded();
      },
      error: (error: HttpErrorResponse) => {
        this.toaster.error(error?.error?.message || 'Failed to fetch focus sessions', 'CLOSED', 5000);
      }
    });
  }

  reactFocus(action: 'start' | 'stop', item?: any): void {
    let taskId: any = Number(item?.taskId ?? item?.task_id ?? 0);

    if (action === 'start' && !taskId) {
      taskId = this.selectedTaskId; 
    }
    

    if(!taskId && this.selectTaskId === null){
      this.toaster.error('Kindly select task first'); 
      return;
    }
    let task = (!taskId)  ? (this.selectTaskId === null ? null : this.selectedTaskId) : taskId;  
    const request$ = action === 'start'
      ? this.dashboardService.startFocusSession(task)
      : this.dashboardService.stopFocusSession();

    request$.subscribe({
      next: (response: any) => {
        if (response?.success === true) {
          this.toaster.success(response?.message, 'CLOSED', 5000);
          this.fetchFocusSessions();
          this.fetchMetrics(); 
          if (action === 'start') {
            const newSession = (response)?.data;
            this.focusSessions = [...(this.focusSessions ?? []), newSession];
            this.hasActiveFocusSession = true;
            this.activeFocusTaskId = Number(newSession.taskId ?? taskId);
            this.buildFocusTaskGroups();
            this.startLiveFocusTimer();
            return;
          }

          if (this.activeSession) {
            clearInterval(this.activeSession);
            this.activeSession = null;
          }

          this.hasActiveFocusSession = false;
          this.activeFocusTaskId = null;
          this.fetchFocusSessions();
        }
      },
      error: (error: HttpErrorResponse) => {
        this.toaster.error(error?.error?.message || 'Failed to react to focus session', 'CLOSED');
      }
    });
  }

  getTasks(): void {
    this.dashboardService.getTasks().subscribe({
      next: (data: taskResponseModel) => {
        this.taskData = data?.data || [];
        this.taskLookup = new Map(this.taskData.map(
          (task: TaskModel) => [Number(task.task_id), task]
        ));

        // ✅ Compare date keys in user's timezone instead of raw timestamps
        const todayKey = getTodayKey();

        this.overdueTask  = [];
        this.pendingTask  = [];
        this.completedTask = [];

        this.taskData.forEach((task: TaskModel) => {
          if (task.status === 'COMPLETED') {
            this.completedTask.push(task);
            return;
          }

          if (!task.duedate) {
            this.pendingTask.push(task);
            return;
          }

          // ✅ Compare dateKey strings — timezone-aware
          const dueDateKey = formatDateKey(task.duedate);
          if (dueDateKey < todayKey) {
            this.overdueTask.push(task);
          } else {
            this.pendingTask.push(task);
          }
        });

        this.buildFocusTaskGroups();
        this.markDashboardLoaded();
      },
      error: (error: HttpErrorResponse) => {
        this.toaster.error(error?.error?.message || 'Failed to fetch tasks', 'CLOSED');
      }
    });
  }
  fetchMetrics(): void {
    this.metricData = [];
    this.dashboardService.fetchMetrics().subscribe({
      next: (response: MetricsResponse) => {
        this.toaster.success(response?.message, 'CLOSED', 5000);
        this.metricResponse = response.data;
        Object.keys(this.metricResponse).forEach((key) => {
          if (key !== 'message' && (key === 'completedTasks' || key === 'pendingTasks' || key === 'overdueTasks' || key === 'focusDuration')) {
            this.metricData.push({
              key: key,
              value: this.metricResponse![key as keyof MetricDataModel],
              caption: key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
              icon: this.getIconForMetric(key),
              iconColor: this.getIconColor(key)
            });
          }
        });
        this.startLiveFocusTimer();
        this.markDashboardLoaded();
      },
      error: (error: any) => {
        this.toaster.error(error?.message || 'Failed to fetch metrics', 'CLOSED', 5000);
      }
    });
  }


  getIconColor(metricKey: string) {
    switch (metricKey) {
      case 'completedTasks':
        return 'green';
      case 'pendingTasks':
        return 'blue';
      case 'overdueTasks':
        return 'red';
      case 'focusDuration':
        return 'purple';
      default:
        return '';
    }
  }

  getIconForMetric(metricKey: string): string {
    switch (metricKey) {
      case 'completedTasks':
        return 'check_circle';
      case 'pendingTasks':
        return 'pending_actions';
      case 'overdueTasks':
        return 'warning';
      case 'focusDuration':
        return 'schedule';
      default:
        return '';
    }
  }

  navigateToTasks(): void{
    // this code has been added for navigation depending on the task
  }

  selectTaskId(task: TaskModel | null): void {
    if (!task || task.task_id === null || task.task_id === undefined) {
      return;
    }

    this.selectedTaskId = task.task_id;
  }
}
