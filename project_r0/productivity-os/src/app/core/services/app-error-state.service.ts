import { Injectable } from "@angular/core";

export interface AppErrorState {
    code: string; 
    title: string; 
    message: string; 
    homeLink?: string; 
}

@Injectable({providedIn: 'root'}) 
export class AppErrorStateService {
    error: AppErrorState | null = null; 
    
    setError(error: AppErrorState): void {
        this.error = error; 
    }

    clear(): void {
        this.error = null; 
    }
}