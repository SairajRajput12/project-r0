import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FocusDataModel } from '../dashboard.model';
import { TaskModel } from '../../../core/models/task.model';
import { formatDate } from '../../../core/shared/timezone';

@Component({
  selector: 'app-task-wedget',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './task-wedget.component.html',
  styleUrls: ['../dashboard.component.scss']
})
export class TaskWedgetComponent {
  @Input() title = 'Overdue tasks';
  @Input() subtitle = 'Tasks that need your attention';
  @Input() items: any[] | null = null;
  @Output() triggerFocus = new EventEmitter<FocusDataModel>();
  @Output() selectTask = new EventEmitter<TaskModel | null>(); 
  @Input() activeTaskId: number | null = null;
  get displayItems(): any[] {
    return this.items ?? [];
  }

  isFocusGroup(item: any): boolean {
    return !!item && (typeof item.totalSeconds === 'number' || typeof item.sessionsCount === 'number' || !!item.taskId);
  }

  isActiveTask(item: any): boolean {
    return Number(item?.taskId ?? item?.task_id ?? 0) === Number(this.activeTaskId ?? 0);
  }

  getPriority(item: any): string {
    if (this.isFocusGroup(item)) {
      return (item.priority ?? this.getFocusPriority(item.totalSeconds ?? 0)).toString().toLowerCase();
    }

    const value = item?.priority;
    if (typeof value === 'number') {
      return value === 1 ? 'low' : value === 2 ? 'medium' : 'high';
    }

    return (value ?? 'low').toString().toLowerCase();
  }

  getFocusPriority(totalSeconds: number): string {
    if (totalSeconds >= 1800) return 'high';
    if (totalSeconds >= 600) return 'medium';
    return 'low';
  }

  formatDuration(totalSeconds: number): string {
    const seconds = Math.max(0, Number(totalSeconds) || 0);

    if (seconds < 60) return `${seconds}s`;

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  }

  focusReact(item: FocusDataModel) {
    this.triggerFocus.emit(item);
  }

  taskselection(item: TaskModel | null){
    if(item === null){
      return; 
    }
    this.selectTask.emit(item); 
  }

  getLiveDuration(item: any): string {
    if (!this.isFocusGroup(item)) return '0s';
    return this.formatDuration(item.totalSeconds ?? 0);
  }
  // Add a helper method to the component
  formatDueDate(duedate: string): string {
    if (!duedate) return '';
    return formatDate(duedate, {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }
}
