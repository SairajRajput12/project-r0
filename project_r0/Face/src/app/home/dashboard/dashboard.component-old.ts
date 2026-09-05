import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);
interface HeatCell {
  date: Date;
  value: number;
  intensity: number;
}


@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.component-old.html',
  styleUrl: './dashboard.component-old.css'
})
export class DashboardComponent {
  labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']; 
  private chart!: Chart;
  activeFilter: 'both' | 'completed' | 'pending' = 'both';
  private completedDataset = {
    label: 'Completed',
    data: [45, 68, 52, 78, 65, 92, 85, 110],
    backgroundColor: '#FF9800',        // Bright Orange (matches image)
    borderColor: '#FF9800',
    borderWidth: 1,
    borderRadius: 6,
    barThickness: 28,
  };

  private pendingDataset = {
    label: 'Pending',
    data: [12, 8, 22, 5, 15, 4, 11, 3],
    backgroundColor: 'rgba(255, 255, 255, 0.35)',  // Light transparent white
    borderColor: 'rgba(255, 255, 255, 0.6)',
    borderWidth: 1,
    borderRadius: 6,
    barThickness: 28,
  };

  private ActualDataSet : any = {
    label: 'Actual',
    data: [12, 8, 22, 5, 15, 4, 11, 3],
    backgroundColor: 'rgba(255, 255, 255, 0.35)',  
    borderColor: '#f5a623',
    fill: true,
    tension: 0.4,                        // ✅ smooth curves
    pointBackgroundColor: '#f5a623',
    pointBorderColor: '#222',
    pointBorderWidth: 2,
    pointRadius: 5,
    pointHoverRadius: 7,
    borderWidth: 2.5
  };

  private EstimatedDataSet : any= {
    label: 'Estimated',
    data: [10, 5, 26, 8, 13, 2, 14, 2],
    backgroundColor: 'rgba(255, 255, 255, 0.35)',  
    borderColor: '#63b3ed',
    fill: true,
    tension: 0.4,
    borderDash: [6, 4],                  // ✅ dashed line
    pointBackgroundColor: '#63b3ed',
    pointBorderColor: '#222',
    pointBorderWidth: 2,
    pointRadius: 5,
    pointHoverRadius: 7,
    borderWidth: 2
  };

  readonly WEEKS = 26;
  readonly DAYS  = 7;
  readonly monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  grid: HeatCell[][] = [];       // [week][day]
  monthLabels: string[] = [];
  dayLabels = ['', 'Mon', '', 'Wed', '', 'Fri', ''];
  scale = [0, 1, 2, 3, 4];

  // Stats
  total      = 0;
  bestDay    = 0;
  activeDays = 0;
  dailyAvg   = '0';
  streak     = 0;
  // Tooltip
  tooltip = { visible: false, date: '', value: '', x: 0, y: 0 };





  ngOnInit(): void {
    this.initChart();
    this.buildGrid();
    this.calcStats();
    this.buildMonthLabels();
  }

  ngOnDestroy(): void {
    this.chart?.destroy(); // ✅ prevent memory leak
  }

  private initChart(): void {
    const ctx = document.getElementById('barChart') as HTMLCanvasElement;
    const ctx1 = document.getElementById('lineChart') as HTMLCanvasElement; 
    const linearCtx = ctx1.getContext('2d') as CanvasRenderingContext2D;
    const actualGradient = linearCtx.createLinearGradient(0, 0, 0, 300);
    actualGradient.addColorStop(0, 'rgba(245,166,35,0.35)');
    actualGradient.addColorStop(1, 'rgba(245,166,35,0.01)');

    const estimatedGradient = linearCtx.createLinearGradient(0, 0, 0, 300);
    estimatedGradient.addColorStop(0, 'rgba(99,179,237,0.2)');
    estimatedGradient.addColorStop(1, 'rgba(99,179,237,0.01)');

    this.ActualDataSet.backgroundColor = actualGradient;
    this.EstimatedDataSet.backgroundColor = estimatedGradient;

    // task priority breakdown
    const dogChart = document.getElementById('dognutChart') as HTMLCanvasElement; 


    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.labels,
        datasets: [this.completedDataset, this.pendingDataset]
      },
      options: {
        responsive: true,
        animation: { duration: 500 },
        backgroundColor: (ctx: any) => {
          const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 400);
          gradient.addColorStop(0, 'rgba(245,166,35,0.95)');
          gradient.addColorStop(1, 'rgba(245,166,35,0.4)');
          return gradient;
        },
        plugins: {
          legend: {
            position: 'top',
            labels: { usePointStyle: true, padding: 20 }
          },
          tooltip: {
            backgroundColor: '#1a1a1a',
            borderColor: '#f5a623',
            borderWidth: 1,
            padding: 14,
            cornerRadius: 8,
            callbacks: {
              label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y} tasks`
            }
          }
        },
        scales: {
          x: { grid: { display: false } },
          y: { display: false }
        }
      }
    });

    this.chart = new Chart(ctx1, {
      type: 'line',
      data: {
        labels: ['Task 1', 'Task 2', 'Task 3', 'Task 4', 'Task 5', 'Task 6', 'Task 7', 'Task 8'],
        datasets: [this.ActualDataSet, this.EstimatedDataSet]
      },
      options: {
        responsive: true,
        animation: { duration: 700, easing: 'easeInOutQuart' },
        interaction: { mode: 'index', intersect: false }, // ✅ hover shows both values
        plugins: {
          legend: { display: false },                     // ✅ custom badges in HTML instead
          tooltip: {
            backgroundColor: '#1a1a1a',
            borderColor: '#f5a623',
            borderWidth: 1,
            padding: 14,
            cornerRadius: 8,
            callbacks: {
              label: ctx => `  ${ctx.dataset.label}: ${ctx.parsed.y}h`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: 'rgba(255,255,255,0.3)', font: { size: 11 } },
            border: { display: false }
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: {
              color: 'rgba(255,255,255,0.3)',
              font: { size: 10 },
              callback: (v) => v + 'h'   // ✅ shows "3h", "4h" on y axis
            },
            border: { display: false }
          }
        }
      }
    });

    this.chart = new Chart(dogChart, {
      type: 'doughnut',
      data: {
        labels: ['High', 'Medium', 'Low'],
        datasets: [{
          data: [18, 15, 9],
          backgroundColor: ['#f5a623', '#63b3ed', '#68d391'],
          borderColor: '#222',
          borderWidth: 3,
          hoverOffset: 8,
        }]
      },
      options: {
        cutout: '72%',
        animation: { duration: 800, easing: 'easeInOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1a1a1a',
            borderColor: '#f5a623',
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: ctx => `  ${ctx.label}: ${ctx.parsed} tasks (${Math.round(ctx.parsed / 42 * 100)}%)`
            }
          }
        },
        // ✅ Updates center text on hover
        onHover: (e: any, els: any[]) => {
          const centerVal   = document.getElementById('centerVal');
          const centerLabel = document.getElementById('centerLabel');
          const labels = ['High Priority', 'Medium', 'Low'];
          const vals   = [18, 15, 9];
          if (els.length && centerVal && centerLabel) {
            centerVal.textContent   = vals[els[0].index].toString();
            centerLabel.textContent = labels[els[0].index];
          } else if (centerVal && centerLabel) {
            centerVal.textContent   = '42';
            centerLabel.textContent = 'Total Tasks';
          }
        }
      }
    });

  }

  setFilter(filter: 'both' | 'completed' | 'pending'): void {
    this.activeFilter = filter;

    const datasets = {
      both:      [this.completedDataset, this.pendingDataset],
      completed: [this.completedDataset],
      pending:   [this.pendingDataset]
    };

    this.chart.data.datasets = datasets[filter];
    this.chart.update(); // ✅ re-render chart
  }
  
  private buildGrid(): void {
    const today = new Date();
    this.grid = [];

    for (let w = this.WEEKS - 1; w >= 0; w--) {
      const week: HeatCell[] = [];
      for (let d = 0; d < this.DAYS; d++) {
        const date = new Date(today);
        date.setDate(today.getDate() - (w * 7 + (this.DAYS - 1 - d)));
        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
        const value = this.generateValue(isWeekend);
        week.push({ date, value, intensity: this.getIntensity(value) });
      }
      this.grid.push(week);
    }
  }


  private generateValue(isWeekend: boolean): number {
    // Replace this with real API data
    const rand = Math.random();
    if (!isWeekend) {
      if (rand < 0.15) return 0;
      if (rand < 0.35) return Math.floor(Math.random() * 3) + 1;
      if (rand < 0.60) return Math.floor(Math.random() * 4) + 3;
      if (rand < 0.85) return Math.floor(Math.random() * 5) + 5;
      return Math.floor(Math.random() * 6) + 8;
    }
    return rand < 0.6 ? 0 : Math.floor(Math.random() * 4) + 1;
  }


  private getIntensity(v: number): number {
    if (v === 0) return 0;
    if (v <= 2)  return 1;
    if (v <= 5)  return 2;
    if (v <= 8)  return 3;
    return 4;
  }

  private calcStats(): void {
    const flat = this.grid.flat();
    this.total      = flat.reduce((s, c) => s + c.value, 0);
    this.bestDay    = Math.max(...flat.map(c => c.value));
    this.activeDays = flat.filter(c => c.value > 0).length;
    this.dailyAvg   = this.activeDays
      ? (this.total / this.activeDays).toFixed(1) : '0';

    // Streak — count back from today
    let streak = 0;
    for (let i = flat.length - 1; i >= 0; i--) {
      if (flat[i].value > 0) streak++;
      else break;
    }
    this.streak = streak;
  }

  private buildMonthLabels(): void {
    let lastMonth = -1;
    this.monthLabels = this.grid.map(week => {
      const month = week[0].date.getMonth();
      if (month !== lastMonth) { lastMonth = month; return this.monthNames[month]; }
      return '';
    });
  }

  showTooltip(cell: HeatCell, event: MouseEvent): void {
    const dateStr = cell.date.toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric'
    });
    this.tooltip = {
      visible: true,
      date: dateStr,
      value: cell.value === 0 ? 'No tasks completed' : `${cell.value} task${cell.value > 1 ? 's' : ''} completed`,
      x: event.clientX + 12,
      y: event.clientY - 36
    };
  }

  moveTooltip(event: MouseEvent): void {
    this.tooltip.x = event.clientX + 12;
    this.tooltip.y = event.clientY - 36;
  }

  hideTooltip(): void {
    this.tooltip.visible = false;
  }

  intensityClass(i: number): string {
    return `i${i}`;
  }
}
