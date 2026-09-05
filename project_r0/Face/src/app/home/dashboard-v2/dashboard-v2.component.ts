import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MetricBoardNavbarComponent } from './metric-board-navbar/metric-board-navbar.component';
import { FetchMatricsResponse, Task } from '../home.model';
import { HomeServiceService } from '../home.service';
import { StatCardComponent } from './stat-card/stat-card.component';
import { OverdueListComponent } from './overdue-list/overdue-list.component';
import { TrendChartComponent } from './trend-chart/trend-chart.component';
import { TimeEstimationComponent } from './time-estimation/time-estimation.component';
import { PriorityDonutComponent } from './priority-donut/priority-donut.component';
import { QuickActionsComponent } from './quick-actions/quick-actions.component';

@Component({
  selector: 'app-dashboard-v2',
  imports: [CommonModule, MatIconModule,MetricBoardNavbarComponent,StatCardComponent,OverdueListComponent,TrendChartComponent,TimeEstimationComponent,PriorityDonutComponent,QuickActionsComponent],
  templateUrl: './dashboard-v2.component.html',
  styleUrls: ['./dashboard-v2.component.css']
})
export class DashboardV2Component implements OnInit {
  userName: string | null = null; 
  dashboardData: FetchMatricsResponse | null = null;
  stats: { label: string, value: number | string }[] = [];
  today: string = '';
  completionRate = 0;
  overdueCount = 0;
  tasksTodayCount = 0;
  tasksTodayCompleted = 0;
  pendingTasksCount = 0;
  selectedPeriod = 'Today'; 
  selectedStartDate = ''; 
  selectedEndDate = ''; 
  taskCompletedToday: number | undefined = 0; 


  constructor(private homeService: HomeServiceService) {}

  ngOnInit(): void {
    this.initiateHomeScreen();
  }

  initiateHomeScreen(): void{
    this.today = new Date().toISOString().slice(0, 10);
    this.userName = sessionStorage.getItem('userName');
    this.homeService.matricsData$.subscribe({
      next: (data:any) => {
        this.dashboardData = data;
        let statistics = data?.data?.taskStats; 
        this.getUserStats(statistics); 
      }
    });
  }

  getUserStats(statistics: any): void{
    let stats =  Object.keys(statistics).map((key) => {
          return { label: key, value: statistics[key] };
    });

    this.completionRate = statistics['completion Rate']; 
    this.pendingTasksCount = statistics['pending Tasks']; 
    const pending = this.dashboardData?.data?.details?.pendingTasks ?? [];
    const completed = this.dashboardData?.data?.details?.completedTasks ?? [];
    this.tasksTodayCount = pending.filter((task: Task) => {
      return (task.duedate.slice(0, 10) === this.today && task.status != 'Closed');
    }).length;

    this.tasksTodayCompleted = completed.filter((task: Task) => {
      return (task.duedate.slice(0,10) === this.today && task.status === 'Closed'); 
    })?.length; 

    this.overdueCount = pending.filter((task: Task) => {
      return (task.duedate < this.today && task.duedate != 'Closed'); 
    })?.length + 1; 
        
    this.overdueTasks = pending.filter((task: Task) => {
      const dueDate = new Date(task.duedate);
      dueDate.setHours(0, 0, 0, 0);
      
      const todayDate = new Date(this.today);
      todayDate.setHours(0, 0, 0, 0);

      return dueDate.getTime() <= todayDate.getTime(); 
    })?.map((task: Task) => {
      const dueDate = new Date(task.duedate);
      dueDate.setHours(0, 0, 0, 0);

      const todayDate = new Date(this.today);
      todayDate.setHours(0, 0, 0, 0);

      const diffTime = todayDate.getTime() - dueDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      return { 
        name: task.title, 
        time: `${diffDays} days Overdue`,
        timeDiff: diffDays 
      }; 
    })
    .sort((a, b) => b.timeDiff - a.timeDiff) || []; 

    this.taskCompletedToday = this.dashboardData?.data?.details?.completedTasks?.filter((val) => val.created_at ===this.today).length; 
  }

  get metricCards() {
    return [
      {
        label: 'TASK COMPLETED',
        value: this.taskCompletedToday,
        subtext: (this.taskCompletedToday === 0) ? 'No Task have been completed today' : `${this.taskCompletedToday} tasks completed`,
        icon: 'check_circle',
        iconClass: this.getRelativeCompletionRate().startsWith('-') ? 'alert' : 'positive'
      },
      {
        label: 'Focus Time',
        value: `${this.tasksTodayCount}h`,
        subtext: `${this.tasksTodayCompleted} completed`,
        icon: (this.tasksTodayCount === 0) ? 'done' : 'check_circle',
        cardClass: (this.tasksTodayCount === 0)  ? 'green' : 'positive',
        iconClass: ((this.tasksTodayCount === 0) ) ? 'green': 'positive'
      },
      {
        label: 'OVERDUE',
        value: this.overdueCount,
        subtext: (this.overdueCount === 0 ) ? 'No Overdue Tasks there' : 'Needs attention',
        icon: (this.overdueCount === 0) ? 'schedule' : 'warning',
        cardClass: (this.overdueCount === 0) ? 'blue' : 'alert',
        iconClass: (this.overdueCount === 0) ? 'blue' : 'alert'
      },
      {
        label: 'PENDING TASKS',
        value: this.pendingTasksCount,
        subtext: (this.pendingTasksCount === 0) ? 'No Tasks Pending' : 'Awaiting progress',
        icon: 'schedule',
        cardClass: (this.pendingTasksCount === 0)  ? 'green' : 'blue',
        iconClass: ((this.pendingTasksCount === 0) ) ? 'green': 'blue'
      }
    ];
  }

  // get metricCards() {
  //   return [
  //     {
  //       label: 'TASK COMPLETED',
  //       value: `${this.dashboardData?.data?.details?.completedTasks?.filter((val) => val.created_at ===this.today).length}`,
  //       subtext: `${this.getRelativeCompletionRate()}`,
  //       icon: this.getRelativeCompletionRate().startsWith('-') ? 'warning' : 'trending_up',
  //       iconClass: this.getRelativeCompletionRate().startsWith('-') ? 'alert' : 'positive'
  //     },
  //     {
  //       label: 'OVERDUE TASKS',
  //       value: this.overdueCount,
  //       subtext: (this.overdueCount === 0 ) ? 'No Overdue Tasks there' : 'Needs attention',
  //       icon: (this.overdueCount === 0) ? 'schedule' : 'warning',
  //       cardClass: (this.overdueCount === 0) ? 'blue' : 'alert',
  //       iconClass: (this.overdueCount === 0) ? 'blue' : 'alert'
  //     },
  //     {
  //       label: 'TASKS TODAY',
  //       value: this.tasksTodayCount,
  //       subtext: `${this.tasksTodayCompleted} completed`,
  //       icon: (this.tasksTodayCount === 0) ? 'done' : 'check_circle',
  //       cardClass: (this.tasksTodayCount === 0)  ? 'green' : 'positive',
  //       iconClass: ((this.tasksTodayCount === 0) ) ? 'green': 'positive'
  //     },
  //     {
  //       label: 'PENDING TASKS',
  //       value: this.pendingTasksCount,
  //       subtext: (this.pendingTasksCount === 0) ? 'No Tasks Pending' : 'Awaiting progress',
  //       icon: 'schedule',
  //       cardClass: (this.pendingTasksCount === 0)  ? 'green' : 'blue',
  //       iconClass: ((this.pendingTasksCount === 0) ) ? 'green': 'blue'
  //     }
  //   ];
  // }

  getRelativeCompletionRate(): string {
    if (!this.dashboardData?.data?.details?.completedTasks) {
      return '0% vs previous period';
    }

    let currentStart = new Date();
    let currentEnd = new Date();
    let prevStart = new Date();
    let prevEnd = new Date();

    switch (this.selectedPeriod) {
      case 'Today': 
        // Current: Today so far
        currentStart.setHours(0, 0, 0, 0);
        currentEnd = new Date();
        
        // Previous: Yesterday
        prevStart = new Date(currentStart);
        prevStart.setDate(prevStart.getDate() - 1);
        prevEnd = new Date(currentStart);
        break; 

      case 'Last 7 days': 
        // Current: Last 7 days
        currentStart.setDate(currentStart.getDate() - 7);
        currentStart.setHours(0, 0, 0, 0);
        currentEnd = new Date();
        
        // Previous: The 7 days before that (Days 8 to 14 ago)
        prevStart = new Date(currentStart);
        prevStart.setDate(prevStart.getDate() - 7);
        prevEnd = new Date(currentStart);
        break; 

      case 'Last 30 Days': 
        // Current: Last 30 days
        currentStart.setDate(currentStart.getDate() - 30);
        currentStart.setHours(0, 0, 0, 0);
        currentEnd = new Date();
        
        // Previous: The 30 days before that (Days 31 to 60 ago)
        prevStart = new Date(currentStart);
        prevStart.setDate(prevStart.getDate() - 30);
        prevEnd = new Date(currentStart);
        break;

      case 'Custom': 
        currentStart = new Date(this.selectedStartDate); 
        currentEnd = new Date(this.selectedEndDate); 
        
        // For custom, shift back by the exact same duration length
        const durationTime = currentEnd.getTime() - currentStart.getTime();
        prevEnd = new Date(currentStart);
        prevStart = new Date(prevEnd.getTime() - durationTime);
        break; 
    }

    const tasks = this.dashboardData.data.details.completedTasks;

    // Helper function to count tasks within a specific range
    const countTasksInrange = (start: Date, end: Date) => {
      return tasks.filter((task: Task) => {
        const taskDate = new Date(task.updated_at).getTime();
        return taskDate >= start.getTime() && taskDate <= end.getTime();
      }).length;
    };

    const currentCount = countTasksInrange(currentStart, currentEnd);
    const previousCount = countTasksInrange(prevStart, prevEnd);

    // Calculate percentage difference
    let percentageChange = 0;
    if (previousCount === 0) {
      percentageChange = currentCount > 0 ? 100 : 0;
    } else {
      percentageChange = Math.round(((currentCount - previousCount) / previousCount) * 100);
    }

    const sign = percentageChange > 0 ? '+' : '';
    const periodLabel = this.selectedPeriod === 'Today' ? 'yesterday' : `last ${this.selectedPeriod.toLowerCase().replace('last ', '')}`;

    return `${sign}${percentageChange}% vs ${periodLabel}`;
  }

  overdueTasks: any = [];

  priorities = [
    { label: 'High Priority', count: 4, percentage: 31, colorClass: 'red' },
    { label: 'Medium Priority', count: 2, percentage: 15, colorClass: 'orange' },
    { label: 'Low Priority', count: 7, percentage: 54, colorClass: 'green' }
  ];
}
