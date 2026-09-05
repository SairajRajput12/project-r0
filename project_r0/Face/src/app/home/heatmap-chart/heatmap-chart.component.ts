import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, SimpleChanges } from '@angular/core'; // ✅ add OnInit
import { FetchMatricsResponse, Task } from '../home.model';

interface HeatCell {
  date: Date;
  value: number;
  intensity: number;
}

@Component({
  standalone: true,
  selector: 'app-heatmap-chart',
  imports: [CommonModule],
  templateUrl: './heatmap-chart.component.html',
  styleUrls: ['./heatmap-chart.component.css']
})
export class HeatmapChartComponent implements OnInit { 

  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() dashboardData: FetchMatricsResponse | null = null; 



  grid: HeatCell[][] = [];
  monthLabels: string[] = [];
  dayLabels = ['Sun', 'Mon', 'Tues', 'Wed', 'Thurs', 'Fri', 'Sat'];
  scale = [0, 1, 2, 3, 4];

  total      = 0;
  bestDay    = 0;
  activeDays = 0;
  dailyAvg   = '0';
  streak     = 0;

  tooltip = { visible: false, date: '', value: '', x: 0, y: 0 };

  readonly WEEKS = 52;
  readonly DAYS  = 7;
   monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  selectedYear = 2026; 

  ngOnInit(): void {
    this.buildGrid();
    this.calcStats();
  }

  ngOnChanges(changes: SimpleChanges): void{
    if(changes['dashboardData']){
      console.log(this.dashboardData); 
      this.setDashboardValues(); 
    }
  }


  private buildGrid(): void {
    this.grid = [];
    this.monthNames = [];

    const jan1 = new Date(this.selectedYear, 0, 1);
    const start = new Date(jan1);
    start.setDate(jan1.getDate() - jan1.getDay());

    const dec31 = new Date(this.selectedYear, 11, 31);
    const cur = new Date(start);
    let lastMonth = -1;

    while (cur <= dec31) {
      const week: HeatCell[] = [];

      for (let d = 0; d < 7; d++) {
        const date = new Date(cur);
        const inYear = date.getFullYear() === this.selectedYear;
        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
        const value = inYear ? 0 : -1;
        week.push({ date, value, intensity: inYear ? 0 : -1 });
        cur.setDate(cur.getDate() + 1);
      }

      const firstInYear = week.find(c => c.intensity !== -1);
      const m = firstInYear?.date.getMonth() ?? -1;

      // ✅ No spacer push — just track month change for CSS
      this.grid.push(week);

      if (m !== -1 && m !== lastMonth) {
        this.monthNames.push(this.monthNames[m]);
        lastMonth = m;
      } else {
        this.monthNames.push('');
      }
    }

    console.log('grid:', this.grid.length, 'monthNames:', this.monthNames.length);
  }

  isValid(updatedTime: Date, mid: number): boolean {
    if (!this.grid[mid] || this.grid[mid].length === 0) return false;

    const firstCell = this.grid[mid][0];
    const lastCell  = this.grid[mid][this.grid[mid].length - 1];

    if (!firstCell?.date || !lastCell?.date) return false;

    return updatedTime >= firstCell.date && updatedTime <= lastCell.date;
  }

  getWeekAndDay(updatedTime: Date): { days: number, week: number } {
    let start = 0;
    let end = this.grid.length - 1;

    while (start <= end) {
      const mid = Math.floor((start + end) / 2);
      if (this.isValid(updatedTime, mid)) {
        const diffInMs = updatedTime.getTime() - this.grid[mid][0].date.getTime();
        const day = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
        return { days: day, week: mid };
      } else if (this.grid[mid][0].date > updatedTime) {
        end = mid - 1;   
      } else {
        start = mid + 1;
      }
    }


    return { week: 0, days: 0 };
  }

  setDashboardValues(): void {

    const allTasks = [
      ...(this.dashboardData?.data?.details?.completedTasks || []),
      ...(this.dashboardData?.data?.details?.pendingTasks   || [])
    ];

    allTasks.forEach((value: Task) => {
      const updatedTime = new Date(value?.updated_at);

      const localDate = new Date(
        updatedTime.getFullYear(),
        updatedTime.getMonth(),
        updatedTime.getDate()
      );

      if (localDate.getFullYear() !== this.selectedYear) return;


      const { week, days } = this.getWeekAndDay(updatedTime);

      if (this.grid[week]?.[days] && this.grid[week][days].intensity !== -1) {
        this.grid[week][days].value++;
        this.grid[week][days].intensity = this.getIntensity(this.grid[week][days].value);
      }
    });

    this.calcStats();
  }

  private generateValue(isWeekend: boolean): number {
    return 0; 
  }

  private getIntensity(v: number): number {
    if (v === 0) return 0;
    if (v <= 2)  return 1;
    if (v <= 5)  return 2;
    if (v <= 8)  return 3;
    return 4;
  }
  

  private calcStats(): void {
    const flat = this.grid.flat().filter(c => c.intensity !== -1);

    this.total      = flat.reduce((s, c) => s + c.value, 0);
    this.bestDay    = flat.length ? Math.max(...flat.map(c => c.value)) : 0;
    this.activeDays = flat.filter(c => c.value > 0).length;
    this.dailyAvg   = this.activeDays
      ? (this.total / this.activeDays).toFixed(1) : '0';

    let allTasks = [
      ...(this?.dashboardData?.data?.details?.pendingTasks   || []),
      ...(this?.dashboardData?.data?.details?.completedTasks || [])
    ];

    allTasks.sort((a: Task, b: Task) =>
      new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime()
    );

    const uniqueDates = [...new Set(
      allTasks.map((t: Task) => {
        const d = new Date(t.updated_at);
        return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      })
    )];

    let maxStreak = 0;
    let currentStreak = 1;

    for (let i = 1; i < uniqueDates.length; i++) {
      const prev = new Date(uniqueDates[i - 1]);
      const curr = new Date(uniqueDates[i]);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 1;                
      }
    }

    this.streak = uniqueDates.length > 0 ? Math.max(maxStreak, 1) : 0;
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

  hideTooltip(): void { this.tooltip.visible = false; }

  intensityClass(intensity: number): string {
    if (intensity === -1) return 'i-hidden'; 
    return `i${intensity}`;
  }

  isMonthStart(weekIndex: number): boolean {
    if (weekIndex === 0) return false;
    const curr = this.grid[weekIndex].find(c => c.intensity !== -1)?.date.getMonth();
    const prev = this.grid[weekIndex - 1].find(c => c.intensity !== -1)?.date.getMonth();
    return curr !== prev;
  }
}