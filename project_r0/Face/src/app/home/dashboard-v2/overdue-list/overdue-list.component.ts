import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-overdue-list',
  imports: [CommonModule, MatIconModule, RouterLinkActive,RouterLink],
  templateUrl: './overdue-list.component.html',
  styleUrls:[ './overdue-list.component.css','../dashboard-v2.component.css']
})
export class OverdueListComponent {
  @Input() overdueTasks: {name: string, time: string}[] = []; 

}
