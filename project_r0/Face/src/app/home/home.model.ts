export interface Task {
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
}

export interface TaskStats {
    "total Tasks": number;
    "completed Tasks": number;
    "pending Tasks": number;
    "completion Rate": string;
}

export interface TaskDetails {
    completedTasks: Task[];
    pendingTasks: Task[];
}

export interface MatricsData {
    userCount: number;
    taskStats: TaskStats;
    details: TaskDetails;
}

export interface FetchMatricsResponse {
    success: boolean;
    message: string;
    data: MatricsData;
}