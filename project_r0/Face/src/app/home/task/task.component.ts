import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon'; 

@Component({
  standalone: true, 
  selector: 'app-task',
  imports: [MatIconModule],
  templateUrl: './task.component.html',
  styleUrl: './task.component.css'
})
export class TaskComponent {

}
