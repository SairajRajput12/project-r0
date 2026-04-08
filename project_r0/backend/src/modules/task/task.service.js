import taskPrismaService from './taskPrismaService.js';

/**
 * 1. Data Validation
 */
function validateTaskData(taskData) {
    const { title, userId, status } = taskData;

    // Check mandatory fields
    if (!title || title.trim() === "") return { valid: false, error: "Title is mandatory" };
    if (!userId) return { valid: false, error: "User ID is required" };
    if (!status) return { valid: false, error: "Status is required" };

    // Validate keys against Schema
    const allowedKeys = [
        'task_id', 'userId', 'status', 'duedate', 'title', 
        'actual_minutes', 'description', 'priority', 
        'estimated_minutes', 'updated_at', 'created_at'
    ];
    
    const keys = Object.keys(taskData);
    const isValidData = keys.every(key => allowedKeys.includes(key));

    return isValidData 
        ? { valid: true, error: null } 
        : { valid: false, error: "Invalid fields found in task data" };
}

/**
 * 2. Main Logic: Addition or Updation Flow
 */
async function taskAdditionOrUpdationService(taskData) {
    const validation = validateTaskData(taskData);
    if (!validation.valid) throw new Error(validation.error);

    // If task_id is present, we update. Otherwise, we create.
    if (taskData.task_id) {
        const { task_id, ...updates } = taskData;
        console.log(`Updating task: ${task_id}`);
        return await taskPrismaService.updateTask(task_id, updates);
    } else {
        console.log("Creating new task...");
        return await taskPrismaService.addTask(taskData);
    }
}

/**
 * 3. Fetch Dashboard Data
 */
async function getDashboardService(userId) {
    if (!userId) throw new Error("User ID is required");
    return await taskPrismaService.getTasksByUserId(userId);
}

/**
 * 4. Fetch Single Task Detail (for Edit Mode)
 */
async function getTaskDetailsService(task_id) {
    const task = await taskPrismaService.getTaskById(task_id);
    if (!task) throw new Error("Task not found");
    return task;
}

/**
 * 5. Delete Logic
 */
async function deleteTaskService(task_id) {
    try {
        return await taskPrismaService.deleteTask(task_id);
    } catch (error) {
        if (error.code === 'P2025') throw new Error("Record not found");
        throw error;
    }
}

export default {
    taskAdditionOrUpdationService,
    getDashboardService,
    getTaskDetailsService,
    deleteTaskService
};