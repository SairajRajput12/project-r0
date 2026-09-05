import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ArcElement, Chart,DoughnutController,Legend,registerables, Tooltip } from 'chart.js';
import { FetchMatricsResponse } from '../home.model';
Chart.register(DoughnutController,ArcElement,Legend,Tooltip); 
@Component({
  standalone: true, 
  selector: 'app-dognut-chart',
  imports: [CommonModule],
  templateUrl: './dognut-chart.component.html',
  styleUrl: './dognut-chart.component.css'
})
export class DognutChartComponent implements OnChanges {
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() centerNum: number|string = 0; 
  @Input() centerHeading: string = ''; 
  @Input() dashboardData:FetchMatricsResponse | null = null; 
  donutData: { 
    id: number,
    legendName: string, 
    count: number, 
    background: string, 
    pct: string }[] = 
    [
      {
        id: 1,
        legendName: '🔴 High Priority',
        count: 0, 
        background: '#f5a623', 
        pct: '0%'
      },
      {
        id: 2,
        legendName: '🟡 Medium',
        count: 0, 
        background: '#63b3ed', 
        pct: '0%'
      },
      {
        id: 3,
        legendName: '🟢  Low',
        count: 0, 
        background: '#68d391', 
        pct: '0%'
      }
    ];

  bottomStats: {
    id: number,
    label: string,
    value: number,
    background: string
  }[] = [
    {
      id: 1, 
      label: 'Overdue', 
      value: 0, 
      background: 'orange'
    },
    {
      id: 2, 
      label: 'Completed', 
      value: 0, 
      background: 'green'
    },
    {
      id: 3, 
      label: 'In Progress', 
      value: 0, 
      background: 'blue'
    }
  ]

  private chart!: Chart;

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dashboardData'] && this.chart) {
      this.calculateDonutData(this.dashboardData);
      this.updateChart();
    }
  }

  ngAfterViewInit(): void {
    this.initiateChart(); 
  }

  initiateChart(): void {
    const dogChart = document.getElementById('dognutChart') as HTMLCanvasElement;
    if (!dogChart) return;
    
    this.calculateDonutData(this.dashboardData);
    this.chart = new Chart(dogChart,{
      type: 'doughnut', 
      data: {
        labels: ['High', 'Medium', 'Low'], 
        datasets: [{
          data: [this.donutData[0].count, this.donutData[1].count, this.donutData[2].count],
          backgroundColor: ['#f5a623', '#63b3ed', '#68d391'],
          borderColor: '#222',
          borderWidth: 1,
          hoverOffset: 8,
        }]
      }, 
      options: {
        cutout: '68%', // donates the hole portion
        animation: { duration: 800, easing: 'easeInOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1a1a1a',
            borderColor: '#f5a623',
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: (ctx: any) => `  ${ctx.label}: ${ctx.parsed} tasks (${Math.round(ctx.parsed / (this.donutData[0].count + this.donutData[1].count + this.donutData[2].count) * 100)}%)`
            }
          }
        },
        onHover: (e: any, els: any[]) => {
          const centerVal   = document.getElementById('centerVal');
          const centerLabel = document.getElementById('centerLabel');
          const labels = ['High Priority', 'Medium', 'Low'];
          const vals = [this.donutData[0].count, this.donutData[1].count, this.donutData[2].count];
          if (els.length && centerVal && centerLabel) {
            centerVal.textContent   = vals[els[0].index].toString();
            centerLabel.textContent = labels[els[0].index];
          } else if (centerVal && centerLabel) {
            centerVal.textContent   = (this.donutData[0].count + this.donutData[1].count + this.donutData[2].count).toString();
            centerLabel.textContent = 'Total Tasks';
          }
        }
      }
    });
  }

  updateChart(): void {
    if (this.chart) {
      this.chart.data.datasets[0].data = [this.donutData[0].count, this.donutData[1].count, this.donutData[2].count];
      this.chart.update();
    }
  }

  calculateDonutData(dashboardData: FetchMatricsResponse | null): void {
    const data = dashboardData || this.dashboardData;
    const pendingTasks = data?.data?.details?.pendingTasks || [];
    
    let highPriorityTask = pendingTasks.filter((task: any) => task.priority === 1);
    let mediumPriorityTask = pendingTasks.filter((task: any) => task.priority === 2);
    let lowPriorityTask = pendingTasks.filter((task: any) => task.priority === 3);

    this.donutData[0].count = highPriorityTask.length;
    this.donutData[1].count = mediumPriorityTask.length;
    this.donutData[2].count = lowPriorityTask.length;

    const totalTasks = highPriorityTask.length + mediumPriorityTask.length + lowPriorityTask.length;
    this.donutData[0].pct = totalTasks ? Math.round((this.donutData[0].count / totalTasks) * 100) + '%' : '0%';
    this.donutData[1].pct = totalTasks ? Math.round((this.donutData[1].count / totalTasks) * 100) + '%' : '0%';
    this.donutData[2].pct = totalTasks ? Math.round((this.donutData[2].count / totalTasks) * 100) + '%' : '0%';

    this.bottomStats[0].value = pendingTasks.filter((task: any) => task.duedate && new Date(task.duedate) < new Date()).length;
    this.bottomStats[1].value = data?.data?.details?.completedTasks?.length || 0;
    this.bottomStats[2].value = pendingTasks.length - this.bottomStats[0].value;
  }
}
