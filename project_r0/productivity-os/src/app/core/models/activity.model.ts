export interface ActivityLog {
  id: number;
  user_id: number;
  action: string;       // 'TASK_COMPLETED' | 'TASK_CREATED' | 'NOTE_CREATED' | 'FOCUS_COMPLETED' etc.
  entity_type: string;  // 'task' | 'note' | 'focus'
  entity_id: number;
  description: string;
  timestamp: string;
  metadata?: any;
}

export interface ActivityLogResponse {
  success: boolean;
  message: string;
  count: number;
  page: number;
  limit: number;
  pagination: {
    page: number;
    limit: number;
    count: number;
    totalItems: number;
    totalPages: number;
  };
  data: ActivityLog[];
}

export interface ActivityFilters {
  fromDate?: string;
  toDate?: string;
  type?: string;
  search?: string;
  page?: number;
  limit?: number;
}
