import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgClass } from '@angular/common';
import { toasterService } from './core/services/toaster.service';
import { AppInitializerService } from './app-initializer.service';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet,NgClass],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  constructor(public toastService: toasterService, public appInit: AppInitializerService){
    console.log(this.appInit.appState); 
  }
  async retry(): Promise<void> {
    this.appInit.appState = 'loading';
    await this.appInit.initialize();
  }
}
