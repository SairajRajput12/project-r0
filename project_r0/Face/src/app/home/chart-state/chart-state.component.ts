import { Component, Input } from '@angular/core';

type ChartState = 'loading' | 'empty' | 'ready';

@Component({
  selector: 'app-chart-state',
  imports: [],
  templateUrl: './chart-state.component.html',
  styleUrl: './chart-state.component.css'
})
export class ChartStateComponent {
  @Input() state: ChartState = 'loading';
  @Input() message: string = '';
  bars = [45, 70, 35, 80, 55, 65];

}
