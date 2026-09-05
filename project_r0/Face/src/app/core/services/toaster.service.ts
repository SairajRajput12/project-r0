import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root'
})
export class toasterService{
    private toasts: {message: string, type: 'error'|'success'|'info'}[] = []; 
    constructor(){}

    private show(message: string, type: 'error' | 'success' | 'info') {
        this.toasts.push({ message, type });
        setTimeout(() => this.toasts.shift(), 3000); // auto dismiss
    }


    showError(message: string){
        this.show(message,'error'); 
    }

    showInfo(message: string){
        this.show(message,'info'); 
    }

    showSuccess(message: string){
        this.show(message,'success'); 
    }

    getToasts() {
        return this.toasts;
    }
}