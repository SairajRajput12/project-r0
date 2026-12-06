import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { DurationPipe } from '../../../shared/pipes/duration.pipe';
@Component({
  selector: 'app-state-card',
  imports: [CommonModule,MatIconModule,DurationPipe],
  templateUrl: './state-card.component.html',
  styleUrls: ['./state-card.component.scss']
})
export class StateCardComponent {
  @Input() label: any = '';
  @Input() value: string | number = '';
  @Input() caption: any = '';
  @Input() icon: string | null | '' = '';
  @Input() iconColor: string = 'green';
  @Input() hasActiveFocusSession: boolean = false;
}
