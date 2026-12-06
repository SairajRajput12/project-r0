import { CommonModule } from '@angular/common';
import { Component, ElementRef, Input, SimpleChanges, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';
import { FetchMatricsResponse, Task } from '../home.model';
import { ChartStateComponent } from '../chart-state/chart-state.component';
Chart.register(...registerables);

@Component({
  selector: 'app-line-chart',
  imports: [CommonModule, FormsModule, ChartStateComponent],  
  templateUrl: './line-chart.component.html',
  styleUrl: './line-chart.component.css'
})
export class LineChartComponent {
  @Input() EstimatedDataSet: any = {};
  @Input() ActualDataSet: any = {};
  @Input() labels: string[] = [];
  @Input() dashboardData: FetchMatricsResponse | null = null;

  @ViewChild('lineCanvas') private lineCanvas!: ElementRef<HTMLCanvasElement>;

  chart!: Chart;
  chartState: 'loading' | 'empty' | 'ready' = 'loading';  // ✅

  readonly currentYear = new Date().getFullYear();
  years = Array.from({ length: 4 }, (_, i) => this.currentYear - 2 + i);
  selectedYear = 'All';

  private activeTasks: string[] = [];
  private actualData: number[]  = [];
  private estimatedData: number[] = [];

  private originalCompletedTasks: Task[] = [];  // ✅
  private originalPendingTasks: Task[]   = [];  // ✅

  ngAfterViewInit(): void {
    this.initGraph();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dashboardData'] && this.dashboardData) {
      // ✅ Cache original data
      this.originalCompletedTasks = this.dashboardData?.data?.details?.completedTasks ?? [];
      this.originalPendingTasks   = this.dashboardData?.data?.details?.pendingTasks   ?? [];

      setTimeout(() => {
        this.filterYearData('All');
      }, 0);
    }
  }

  initGraph(): void {
    if (!this.lineCanvas) return;
    if (this.chart) this.chart.destroy();

    const ctx1 = this.lineCanvas.nativeElement;
    const linearCtx = ctx1.getContext('2d');
    if (!linearCtx) return;

    const actualGradient = linearCtx.createLinearGradient(0, 0, 0, 300);
    actualGradient.addColorStop(0, 'rgba(245,166,35,0.35)');
    actualGradient.addColorStop(1, 'rgba(245,166,35,0.01)');

    const estimatedGradient = linearCtx.createLinearGradient(0, 0, 0, 300);
    estimatedGradient.addColorStop(0, 'rgba(99,179,237,0.2)');
    estimatedGradient.addColorStop(1, 'rgba(99,179,237,0.01)');

    this.ActualDataSet.backgroundColor    = actualGradient;
    this.EstimatedDataSet.backgroundColor = estimatedGradient;

    this.chart = new Chart(ctx1, {
      type: 'line',
      data: {
        labels: this.labels,
        datasets: [this.ActualDataSet, this.EstimatedDataSet]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 700, easing: 'easeInOutQuart' },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1a1a1a',
            borderColor: '#f5a623',
            borderWidth: 1,
            padding: 14,
            cornerRadius: 8,
            callbacks: {
              label: (ctx: any) => `  ${ctx.dataset.label}: ${ctx.parsed.y}h`
            }
          }
        },
        scales: {
          x: {
            display: false,
            grid: { display: false },
            border: { display: false }
          },
          y: {
            display: false,
            beginAtZero: true,
            grid: { display: false },
            border: { display: false }
          }
        }
      }
    });
  }

  filterYearData(value: string): void {
    // ✅ Use cached original data
    let completedTasks = [...this.originalCompletedTasks];
    let pendingTasks   = [...this.originalPendingTasks];

    if (value !== 'All') {
      const year = Number(value);
      completedTasks = completedTasks.filter((task: Task) =>
        new Date(task.created_at).getFullYear() === year
      );
      pendingTasks = pendingTasks.filter((task: Task) =>
        new Date(task.created_at).getFullYear() === year
      );
    }

    const completedTitles = completedTasks.map((task: Task) => task.title);
    const pendingTitles   = pendingTasks.map((task: Task) => task.title);
    const tasks = [...new Set([...completedTitles, ...pendingTitles])];

    const taskDetails: Record<string, { actual_minutes: number; estimated_minutes: number }> = {};

    completedTasks.forEach((task: Task) => {
      if (task?.title) {
        taskDetails[task.title] = {
          actual_minutes:    task.actual_minutes    ?? 0,
          estimated_minutes: task.estimated_minutes ?? 0
        };
      }
    });

    pendingTasks.forEach((task: Task) => {
      if (task?.title && !taskDetails[task.title]) {
        taskDetails[task.title] = {
          actual_minutes:    task.actual_minutes    ?? 0,
          estimated_minutes: task.estimated_minutes ?? 0
        };
      }
    });

    const actualData    = tasks.map(t => taskDetails[t]?.actual_minutes    || 0);
    const estimatedData = tasks.map(t => taskDetails[t]?.estimated_minutes || 0);

    // ✅ Empty state
    if (tasks.length === 0) {
      this.chartState = 'empty';
      if (this.chart) { this.chart.destroy(); this.chart = null!; }
      return;
    }

    this.activeTasks   = tasks;
    this.actualData    = actualData;
    this.estimatedData = estimatedData;

    // ✅ Always destroy and reinit
    if (this.chart) { this.chart.destroy(); this.chart = null!; }

    this.chartState = 'ready';
    setTimeout(() => this.renderChart(), 0);
  }

  private renderChart(): void {
    this.initGraph();
    if (this.chart) {
      this.chart.data.labels           = this.activeTasks;
      this.chart.data.datasets[0].data = this.actualData;
      this.chart.data.datasets[1].data = this.estimatedData;
      this.chart.update('active');
    }
  }

  onYearChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    if (target) this.filterYearData(target.value);
  }
}