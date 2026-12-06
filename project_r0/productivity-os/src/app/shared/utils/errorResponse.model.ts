export interface ErrorResponse {
    success: boolean;
    message: string
    errors?: any; 
    status?: number | string; 
}