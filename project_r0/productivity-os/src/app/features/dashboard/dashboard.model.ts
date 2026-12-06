export interface MetricDataModel{
    completedTasks: number; 
    pendingTasks: number; 
    overdueTasks: number; 
    focusDuration: number; 
    message: string; 
}

export interface MetricsResponse {
    success: string | boolean; 
    message: string; 
    data: MetricDataModel; 
}
interface PaginationModel{
    page: number; 
    limit: number; 
    count: number; 
    totalItems: number; 
    totalPages: number; 
}

export interface FocusDataModel{
    id: number; 
    userId: number; 
    taskId: number; 
    startTime: string; 
    endTime: string | null; 
    duration: string | null | number; 
}

export interface FocusResponse{
    success: boolean; 
    message: string; 
    count: number; 
    page: number; 
    limit: number; 
    pagination: PaginationModel; 
    data: FocusDataModel[]; 
}

export interface FocusPostModel {
    id: number; 
    userId: number; 
    taskId: number; 
    startTime: string;
    endTime: string | null; 
    duration: string | number | null; 
}

export interface StartFocusResponse{
    success: boolean; 
    message: string;
    data: FocusPostModel; 
}

export interface StopFocusResponse{
    success: boolean; 
    message: string;
    data: FocusPostModel; 
}