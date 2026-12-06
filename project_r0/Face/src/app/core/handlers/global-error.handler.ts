import { ErrorHandler, Injectable, NgZone } from "@angular/core";

@Injectable() 
export class GlobalErrorHandler implements ErrorHandler {
    constructor(private zone: NgZone){} 
    handleError(error: any): void {
        const message = error?.message || 'An unexpected error occurred';
        const status = error?.status;

        this.zone.run(() => {
        switch (status) {
            case 401:
            console.error('Unauthorized - redirecting to login');
            // redirect to /auth
            break;
            case 403:
            console.error('Forbidden - access denied');
            break;
            case 404:
            console.error('Resource not found');
            break;
            case 500:
            console.error('Server error');
            break;
            default:
            console.error('Error:', message);
        }
        });
    }
}