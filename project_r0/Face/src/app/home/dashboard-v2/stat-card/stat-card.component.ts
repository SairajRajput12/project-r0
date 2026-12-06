import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

export interface StatCardItem {
  label: string;
  value: number | string | undefined;
  subtext: string;
  icon: string;
  iconClass?: string;
  cardClass?: string;
}

@Component({
  selector: 'app-stat-card',
  imports: [CommonModule, MatIconModule, MatCardModule],
  templateUrl: './stat-card.component.html',
  styleUrls: ['./stat-card.component.css']
})
export class StatCardComponent implements AfterViewInit {
  @Input() stats: StatCardItem[] = [];
  loaded = false;

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.loaded = true;
    }, 80);
  }
}
