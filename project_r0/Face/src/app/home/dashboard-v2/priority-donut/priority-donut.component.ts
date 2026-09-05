import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FetchMatricsResponse, Task } from '../../home.model';
import { MatIconModule } from '@angular/material/icon';

interface PriorityItem {
  label: string;
  count: number;
  pct: number;
  color: string;
}

@Component({
  selector: 'app-priority-donut',
  standalone: true,
  imports: [FormsModule, MatIconModule, CommonModule],
  templateUrl: './priority-donut.component.html',
  styleUrls: ['./priority-donut.component.css', '../dashboard-v2.component.css']
})
export class PriorityDonutComponent {
 @Input() dashboardData: FetchMatricsResponse | null = null;

  selectedFilter = 'All Tasks';
  filterOptions  = ['All Tasks', 'Completed', 'Pending'];

  totalTasks  = 0;
  priorities: PriorityItem[] = [];

  // SVG donut — r=45, circumference = 2π×45 ≈ 282.7
  readonly CIRCUMFERENCE = 282.7;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dashboardData'] && this.dashboardData) {
      this.buildPriority('All Tasks');
    }
  }

  buildPriority(filter: string): void {
    const completed = this.dashboardData?.data?.details?.completedTasks ?? [];
    const pending   = this.dashboardData?.data?.details?.pendingTasks   ?? [];

    let tasks: Task[] = [];
    if (filter === 'Completed')  tasks = completed;
    else if (filter === 'Pending') tasks = pending;
    else tasks = [...completed, ...pending];

    this.totalTasks = tasks.length;

    // ✅ priority: 0=low, 1=high, 2=medium, 3=critical
    const high   = tasks.filter((t: Task) => t.priority === 1 || t.priority === 3).length;
    const medium = tasks.filter((t: Task) => t.priority === 2).length;
    const low    = tasks.filter((t: Task) => t.priority === 0).length;

    const total = this.totalTasks || 1;

    this.priorities = [
      { label: 'High Priority',   count: high,   pct: Math.round(high   / total * 100), color: '#fc8181' },
      { label: 'Medium Priority', count: medium, pct: Math.round(medium / total * 100), color: '#f5a623' },
      { label: 'Low Priority',    count: low,    pct: Math.round(low    / total * 100), color: '#68d391' },
    ];
  }

  onFilterChange(value: string): void {
    this.buildPriority(value);
  }

  // ✅ Donut dash array for each segment
  getDash(pct: number): string {
    const filled = (pct / 100) * this.CIRCUMFERENCE;
    return `${filled} ${this.CIRCUMFERENCE}`;
  }

  // ✅ Offset each segment after the previous
  getOffset(index: number): string {
    let offset = 0;
    for (let i = 0; i < index; i++) {
      offset += (this.priorities[i].pct / 100) * this.CIRCUMFERENCE;
    }
    return `${-offset}`;
  }
}