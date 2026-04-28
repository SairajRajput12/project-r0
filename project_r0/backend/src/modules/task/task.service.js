import TaskRepository from './task.repository.js';

/**
 * 1. Data Validations
 * Checks if mandatory fields exist and filters out keys not in the Prisma Schema.
 */
function validateTaskData(taskData) {
    const { title, userId, status } = taskData;

    // Check mandatory fields
    if (!title || typeof title !== 'string' || title.trim() === "") {
        return { valid: false, error: "Title is mandatory" };
    }
    if (userId === undefined || userId === null) {
        return { valid: false, error: "User ID is required" };
    }
    if (!status) {
        return { valid: false, error: "Status is required" };
    }

    // Keys allowed by your Prisma Model
    const allowedKeys = [
        'task_id', 'userId', 'status', 'duedate', 'title', 
        'actual_minutes', 'description', 'priority', 
        'estimated_minutes', 'notes'
    ];
    
    // Check if any key in the incoming object is NOT in our allowed list
    const incomingKeys = Object.keys(taskData);
    const invalidFields = incomingKeys.filter(key => !allowedKeys.includes(key));

    if (invalidFields.length > 0) {
        return { 
            valid: false, 
            error: `Invalid fields found: ${invalidFields.join(', ')}` 
        };
    }

    return { valid: true, error: null };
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
        const updatedTask = await TaskRepository.updateTask(task_id, updates);
        
        const activity = await TaskRepository.storeActivity({
            entity_type: 'TASK', 
            entity_id: task_id,
            action: 'UPDATING_TASK', 
            metadata: taskData
        });

        return {
            message: 'Task updated successfully!', 
            updatedTask, 
            activity
        };
    } else {
        console.log("Creating new task...");
        const createdTask = await TaskRepository.addTask(taskData);
        
        const entityActionLabel = taskData.notes ? 'CREATING_AND_ADDING_NOTES' : 'CREATING_TASK';

        const activity = await TaskRepository.storeActivity({
            entity_type: 'TASK', 
            entity_id: createdTask.task_id, 
            action: entityActionLabel, 
            metadata: taskData
        });

        return {
            message: 'Task Created Successfully', 
            createdTask, 
            activity
        };
    }
}

/**
 * 3. Fetch Dashboard Data
 */
async function getDashboardService(userId) {
    if (!userId) throw new Error("User ID is required");
    
    const getList = await TaskRepository.getTasksByUserId(userId);
    
    const activity = await TaskRepository.storeActivity({
        entity_type: 'TASK', 
        entity_id: userId, 
        action: 'GETTING_TASKS_BY_USER_ID', 
        metadata: { count: getList.length }
    });

    return {
        message: 'Tasks fetched successfully', 
        getList, 
        activity
    };
}

/**
 * 4. Fetch Single Task Detail
 */
async function getTaskDetailsService(task_id, authenticatedUserId) {
    const task = await TaskRepository.getTaskById(task_id, authenticatedUserId);
    
    if (!task) {
        const error = new Error("Task Not Found");
        error.statusCode = 204; 
        throw error;
    }

    return {
        message: 'Task details fetched successfully', 
        task
    };
}

/**
 * 5. Delete Logic
 */
async function deleteTaskService(task_id, userId) {
    try {
        const deleteTask = await TaskRepository.deleteTask(task_id, userId);
        
        const activity = await TaskRepository.storeActivity({
            entity_type: 'TASK', 
            entity_id: task_id, 
            action: 'DELETING_TASK', 
            metadata: { deletedAt: new Date().toISOString() }
        });

        return {
            message: 'Task deleted successfully', 
            task: deleteTask, 
            activity
        };
    } catch (error) {
        // Prisma Error Code: P2025 is "Record not found"
        if (error.code === 'P2025') {
            const customError = new Error('Record is not present!'); 
            customError.statusCode = 204; 
            throw customError; 
        }
        throw error;
    }
}

export default {
    taskAdditionOrUpdationService,
    getDashboardService,
    getTaskDetailsService,
    deleteTaskService
};