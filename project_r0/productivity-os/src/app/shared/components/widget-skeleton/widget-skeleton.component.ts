import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgFor } from '@angular/common';

@Component({
  selector: 'app-widget-skeleton',
  standalone: true,
  imports: [CommonModule, NgFor],
  templateUrl: './widget-skeleton.component.html',
  styleUrl: './widget-skeleton.component.scss',
})
export class WidgetSkeletonComponent {
  /** How many placeholder lines to render in the body — match roughly what the real widget shows. */
  @Input() lines = 3;

  get lineArray(): number[] {
    return Array.from({ length: this.lines }, (_, i) => i);
  }
}
