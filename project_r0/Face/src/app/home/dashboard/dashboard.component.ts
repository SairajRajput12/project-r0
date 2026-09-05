import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
// import { BarChartComponent } from '../bar-chart/bar-chart.component';
import { DognutChartComponent } from '../dognut-chart/dognut-chart.component';
import { HeatmapChartComponent } from '../heatmap-chart/heatmap-chart.component';
import { BarChartComponent } from "../bar-chart/bar-chart.component";
import { LineChartComponent } from '../line-chart/line-chart.component';
import { HomeServiceService } from '../home.service';
import { FetchMatricsResponse, Task } from '../home.model';



@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, DognutChartComponent, HeatmapChartComponent, BarChartComponent,LineChartComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})

export class DashboardComponent {
  userName: string | null = '';
  labels: string[] = [];
  stats: { label: string, value: number | string }[] = [];
  tasks: string[] = []; 
  activeFilter: 'both' | 'completed' | 'pending' = 'both';
  completedDataset = {
    label: 'Completed',
    data: [12,13],
    backgroundColor: '#FF9800',       
    borderColor: '#FF9800',
    borderWidth: 1,
    borderRadius: 6,
    barThickness: 28,
  };

  pendingDataset = {
    label: 'Pending',
    data: [12,13],
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    borderColor: 'rgba(255, 255, 255, 0.6)',
    borderWidth: 1,
    borderRadius: 6,
    barThickness: 28,
  };
  ActualDataSet : any = {
    label: 'Actual',
    data: [12, 8, 22, 5, 15, 4, 11, 3],
    backgroundColor: 'rgba(255, 255, 255, 0.35)',  
    borderColor: '#f5a623',
    fill: true,
    tension: 0.4,                        
    pointBackgroundColor: '#f5a623',
    pointBorderColor: '#222',
    pointBorderWidth: 2,
    pointRadius: 5,
    pointHoverRadius: 7,
    borderWidth: 2.5
  };

  EstimatedDataSet : any= {
    label: 'Estimated',
    data: [10, 5, 26, 8, 13, 2, 14, 2],
    backgroundColor: 'rgba(255, 255, 255, 0.35)',  
    borderColor: '#63b3ed',
    fill: true,
    tension: 0.4,
    borderDash: [6, 4],                 
    pointBackgroundColor: '#63b3ed',
    pointBorderColor: '#222',
    pointBorderWidth: 2,
    pointRadius: 5,
    pointHoverRadius: 7,
    borderWidth: 2
  };

  dashboardData: FetchMatricsResponse | null = null;

  constructor(private homeService: HomeServiceService){

  }

  ngOnInit(): void {
    this.initiateHomeScreen(); 
  }

  initiateHomeScreen(): void{
    this.userName = sessionStorage.getItem('userName');
    this.homeService.matricsData$.subscribe({
      next: (data:any) => {
        this.dashboardData = data;
        console.log('Data received in child component:', this.dashboardData);
        let statistics = data?.data?.taskStats; 
        this.initiateBarGraphData(); 
        this.initiateLineGraphData();
        if (statistics) {
          this.stats = this.getUserStats(statistics); 
        } else {
          this.stats = [];
        }
      }
    });
  }

  initiateLineGraphData(): void {
    const completedTitles = this.dashboardData?.data?.details?.completedTasks?.map((task: Task) => task.title) ?? [];
    const pendingTitles = this.dashboardData?.data?.details?.pendingTasks?.map((task: Task) => task.title) ?? [];
    this.tasks = [...new Set([...completedTitles, ...pendingTitles])];

    const taskDetails: Record<string, { actual_minutes: number; estimated_minutes: number }> = {};

    this.dashboardData?.data?.details?.completedTasks?.forEach((task: Task) => {
      if (task?.title) {
        taskDetails[task.title] = {
          actual_minutes: task.actual_minutes ?? 0,
          estimated_minutes: task.estimated_minutes ?? 0
        };
      }
    });

    this.dashboardData?.data?.details?.pendingTasks?.forEach((task: Task) => {
      if (task?.title && !taskDetails[task.title]) {
        taskDetails[task.title] = {
          actual_minutes: task.actual_minutes ?? 0,
          estimated_minutes: task.estimated_minutes ?? 0
        };
      }
    });

    this.ActualDataSet.data = this.tasks.map(title => taskDetails[title]?.actual_minutes || 0);
    this.EstimatedDataSet.data = this.tasks.map(title => taskDetails[title]?.estimated_minutes || 0);
  }

  initiateBarGraphData(): void {
    const completedMonths = this.dashboardData?.data?.details?.completedTasks?.map((task: Task) =>
      new Date(task.duedate).toLocaleString('default', { month: 'short' })
    ) ?? [];
    const pendingMonths = this.dashboardData?.data?.details?.pendingTasks?.map((task: Task) =>
      new Date(task.duedate).toLocaleString('default', { month: 'short' })
    ) ?? [];

    this.labels = [...new Set([...completedMonths, ...pendingMonths])];

    const completedCountByMonth: { [key: string]: number } = {};
    const pendingCountByMonth: { [key: string]: number } = {};

    this.dashboardData?.data?.details?.completedTasks?.forEach((task: Task) => {
      const month = new Date(task.duedate).toLocaleString('default', { month: 'short' });
      completedCountByMonth[month] = (completedCountByMonth[month] || 0) + 1;
    });

    this.dashboardData?.data?.details?.pendingTasks?.forEach((task: Task) => {
      const month = new Date(task.duedate).toLocaleString('default', { month: 'short' });
      pendingCountByMonth[month] = (pendingCountByMonth[month] || 0) + 1;
    });

    this.completedDataset.data = this.labels.map(month => completedCountByMonth[month] || 0);
    this.pendingDataset.data = this.labels.map(month => pendingCountByMonth[month] || 0);
  }

  getUserStats(statistics: any): {label: string, value: number| string}[] {
    let stats =  Object.keys(statistics).map((key) => {
          return { label: key, value: statistics[key] };
    });


    if(this.dashboardData?.data?.userCount){
      stats.push({
        label: 'User Counts', 
        value: this.dashboardData?.data?.userCount+1
      });
    }

    const tasksPerDay = this.calculateTasksCreatedPerDay(this.dashboardData?.data?.details);
    stats.push({
      label: 'Task Created Per Day', 
      value: tasksPerDay
    }); 


    if(this.dashboardData && 'data' in this.dashboardData && this.dashboardData.data?.details?.pendingTasks){
      stats.push({
        label: 'Ongoing Tasks',
        value: this.dashboardData.data.details.pendingTasks.length
      });
    }

    return stats; 
  }

  calculateTasksCreatedPerDay(details: any): string {
    if (!details || (!details.completedTasks && !details.pendingTasks)) {
      return '0';
    }

    // Combine all tasks
    const allTasks = [
      ...(details.completedTasks || []),
      ...(details.pendingTasks || [])
    ];

    if (allTasks.length === 0) {
      return '0';
    }

    // Group tasks by date (YYYY-MM-DD)
    const tasksByDate = new Map<string, number>();
    
    allTasks.forEach((task: any) => {
      const date = new Date(task.created_at);
      const dateKey = date.toISOString().split('T')[0]; // Get YYYY-MM-DD
      tasksByDate.set(dateKey, (tasksByDate.get(dateKey) || 0) + 1);
    });

    // Calculate average tasks per day
    const uniqueDays = tasksByDate.size;
    const totalTasks = allTasks.length;
    const tasksPerDay = (totalTasks / uniqueDays).toFixed(2);

    return tasksPerDay;
  }

}
