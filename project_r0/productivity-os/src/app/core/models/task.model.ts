export interface paginationModel {
    page: number; 
    limit: number; 
    count: number; 
    totalItems: number; 
    totalPages: number; 
}

export interface TaskModel {
    task_id: number; 
    userId: number; 
    status: string; 
    duedate: string; 
    title: string; 
    actual_minutes: number;
    description: string;
    priority: number;
    estimated_minutes: number;
    updated_at: string;
    created_at: string;   
    _search?: string; 
    plainDescription?: string;
}

export interface taskResponseModel {
    success: boolean; 
    message: string; 
    count: number; 
    page: number; 
    limit: number; 
    pagination: paginationModel; 
    data: TaskModel[];
}

export interface taskDetailResponse {
    success: boolean; 
    data: taskDetailR; 
}

interface taskDetailR{
    message: string; 
    task: taskDetail; 
}

export interface taskDetail{
    task_id: number; 
    userId: number; 
    status: string; 
    duedate: Date; 
    title: string; 
    actual_minutes: number; 
    description: string; 
    priority: number; 
    estimated_minutes: number; 
    updated_at: Date; 
    created_at: Date; 
    notes?: NoteModel[]; 
}

export interface NoteModel {
    id: number; 
    task_id: number; 
    title: string; 
    content: string; 
    created_at: Date; 
    updated_at:Date; 
    plainContent?: string;
}

export interface taskUpdateData {
    message: string;
    updatedTask: TaskModel;
}

export interface taskUpdateResponse {
    success: boolean;
    message: string;
    data: taskUpdateData;
}

export interface taskUpdationResponse {
    message: string;
    updatedTask?: TaskModel;
    createdTask?: TaskModel;
}

export interface TaskAdditionResponse{
    success: boolean; 
    message: string;
    data: taskUpdationResponse;  
}

export interface TaskAddition {
  userId: number;
  task_id: number;
  title: string;
  description: string;
  status: string;
  priority: number;
  estimated_minutes: number;
  actual_minutes: number;
  duedate: Date;
}

export interface TaskCreationRequest {
    title: string;
    description: string;
    status: string;
    priority: number;
    estimated_minutes: number;
    actual_minutes: number;
    duedate: string | null;
    notes?: {
        create: Array<{
            title: string;
            content: string;
        }>;
    };
}

export interface TaskCreationResponse {
    success: boolean;
    message: string;
    data?: {
        id?: number;
        title?: string;
        description?: string;
        status?: string;
        priority?: number;
        estimated_minutes?: number;
        actual_minutes?: number;
        duedate?: string | null;
        notes?: Array<{ id?: number; title?: string; content?: string }>;
    };
}