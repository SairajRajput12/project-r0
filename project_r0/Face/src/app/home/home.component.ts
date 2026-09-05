import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { HomeServiceService } from './home.service';
import { FetchMatricsResponse } from './home.model';
import { toasterService } from '../core/services/toaster.service';
import { MatIconModule } from '@angular/material/icon';
import { TimeEstimationComponent } from './dashboard-v2/time-estimation/time-estimation.component';
@Component({
  selector: 'app-home',
  imports: [RouterOutlet, RouterLink, RouterLinkActive,MatIconModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  userName: string|null = ''; 

  constructor(private homeService: HomeServiceService,private toaster: toasterService){
    this.fetchUserData(); 
  }

  fetchUserData(): void{
    this.userName = sessionStorage.getItem('userName'); 
    this.homeService.fetchMatrics().subscribe({
      next: (data:FetchMatricsResponse | []) => {
        this.homeService.setMatricsData(data); 
        this.toaster.showSuccess(`Welcome ${this.userName} on the productivity OS Productivity`);
      }, 
      error: (error:any) => {
        this.toaster.showError(`Unable to fetch the data for ${this.userName} on the productivity OS Productivity`); 
      }
    });
  }
}
