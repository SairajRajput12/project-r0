import { Component, Input, ViewChild, ElementRef, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { FetchMatricsResponse, Task } from '../home.model';
import { FormsModule } from '@angular/forms';
import { ChartStateComponent } from '../chart-state/chart-state.component';
Chart.register(...registerables);

@Component({
  standalone: true, 
  selector: 'app-bar-chart',
  imports: [FormsModule,ChartStateComponent],
  templateUrl: './bar-chart.component.html',
  styleUrl: './bar-chart.component.css'
})
export class BarChartComponent implements OnChanges, OnDestroy {
  @Input() labels: string[] = [];
  @Input() completedDataset: any = {};
  @Input() pendingDataset: any = {};
  @Input() dashboardData : FetchMatricsResponse | null = null;
  readonly currentYear = new Date().getFullYear();
  years = Array.from(
    { length: 4 },
    (_, i) => this.currentYear - 2 + i   // 2024, 2025, 2026, 2027
  );
  selectedYear = "All";
  chartState: 'loading' | 'empty' | 'ready' = 'loading';  
  // Use ViewChild instead of document.getElementById
  @ViewChild('barCanvas') private barCanvas!: ElementRef<HTMLCanvasElement>;
  private chart!: Chart; 

  // Watch for input changes so the chart updates when data arrives
  private originalCompletedTasks: Task[] = [];
  private originalPendingTasks: Task[]   = [];
  pendingData: any   = [];
  completedData: any = [];
  activeMonths: any  = [];




  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dashboardData'] && this.dashboardData) {
      this.originalCompletedTasks = this.dashboardData?.data?.details?.completedTasks ?? [];
      this.originalPendingTasks   = this.dashboardData?.data?.details?.pendingTasks   ?? [];

      setTimeout(() => {
        if (!this.chart) {
          this.initGraph();
        }
        this.filterYearData('All');
      }, 0);
    }
  }

  ngAfterViewInit(): void {
    this.initGraph();
  }

  initGraph(): void {
    if (!this.barCanvas) return;
    if (this.chart) this.chart.destroy();

    const ctx = this.barCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    // ✅ Gradient on the canvas context directly
    const completedGradient = ctx.createLinearGradient(0, 0, 0, 300);
    completedGradient.addColorStop(0, 'rgba(245,166,35,0.95)');
    completedGradient.addColorStop(1, 'rgba(245,166,35,0.45)');

    // ✅ Apply gradient to dataset before creating chart
    this.completedDataset.backgroundColor = completedGradient;
    this.completedDataset.borderRadius    = { topLeft: 6, topRight: 6 };
    this.completedDataset.borderSkipped   = false;
    this.completedDataset.maxBarThickness = 28;
    this.completedDataset.barPercentage   = 0.5;
    this.completedDataset.categoryPercentage = 0.6;

    this.pendingDataset.backgroundColor   = 'rgba(120,120,120,0.45)';
    this.pendingDataset.borderRadius      = { topLeft: 6, topRight: 6 };
    this.pendingDataset.borderSkipped     = false;
    this.pendingDataset.maxBarThickness   = 28;
    this.pendingDataset.barPercentage     = 0.5;
    this.pendingDataset.categoryPercentage = 0.6;

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.labels,
        datasets: [this.completedDataset, this.pendingDataset]
      },
      options: {
        responsive: true,                    // ✅ was false — must be true
        maintainAspectRatio: false,
        animation: { duration: 500 },
        plugins: {
          legend: { display: false },        // ✅ use custom HTML legend instead
          tooltip: {
            backgroundColor: '#1a1a1a',
            borderColor: 'rgba(245,166,35,0.3)',
            borderWidth: 1,
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: (ctx: any) => `  ${ctx.dataset.label}: ${ctx.parsed.y} tasks`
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

    const completedByMonth = new Array(12).fill(0);
    const pendingByMonth   = new Array(12).fill(0);

    completedTasks.forEach((task: Task) => {
      completedByMonth[new Date(task.created_at).getMonth()]++;
    });
    pendingTasks.forEach((task: Task) => {
      pendingByMonth[new Date(task.created_at).getMonth()]++;
    });

    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun',
                        'Jul','Aug','Sep','Oct','Nov','Dec'];

    const activeMonths = monthNames.filter((_, i) =>
      completedByMonth[i] > 0 || pendingByMonth[i] > 0
    );

    const completedData = activeMonths.map(m => completedByMonth[monthNames.indexOf(m)]);
    const pendingData   = activeMonths.map(m => pendingByMonth[monthNames.indexOf(m)]);

    if (activeMonths.length === 0) {
      this.chartState = 'empty';
      if (this.chart) {
        this.chart.destroy();             // ✅ destroy chart when empty
        this.chart = null!;
      }
      return;
    }

    this.pendingData   = pendingData;
    this.completedData = completedData;
    this.activeMonths  = activeMonths;

    // ✅ Always destroy and reinit — avoids stale chart reference
    if (this.chart) {
      this.chart.destroy();
      this.chart = null!;
    }

    this.chartState = 'ready';

    // ✅ Always wait for @if to render canvas
    setTimeout(() => this.renderChart(), 0);
  }

  private renderChart(): void {
    this.initGraph();

    if (this.chart) {
      this.chart.data.labels           = this.activeMonths;
      this.chart.data.datasets[0].data = this.completedData;
      this.chart.data.datasets[1].data = this.pendingData;
      this.chart.update('active');
    }
  }

  
  onYearChange(value: string): void {
    this.filterYearData(value);
  }
  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
    }
  }
}