import TaskRepository from './task.repository.js'; 
/**
 * 1. Data Validations
 */
function validateTaskData(taskData) {
    const { title, userId, status } = taskData;

    // Check mandatory fields
    if (!title || title.trim() === "") return { valid: false, error: "Title is mandatory" };
    if (!userId) return { valid: false, error: "User ID is required" };
    if (!status) return { valid: false, error: "Status is required" };

    // Validate keys against Schema
    const allowedKeys = [
        'userId', 'status', 'duedate', 'title', 
        'actual_minutes', 'description', 'priority', 
        'estimated_minutes'
    ];
    
    const keys = Object.keys(taskData);
    const isValidData = allowedKeys.every(key => keys.includes(key));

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
        const updatedTask =  await TaskRepository.updateTask(task_id, updates);
        const activity = await TaskRepository.storeActivity({
            entity_type: 'TASK', 
            entity_id: task_id,
            action: 'UPDATING_TASK', 
            metadata: taskData
        });
        return {
            message: 'Task updated succesfully !', 
            updatedTask: updatedTask, 
            activity: activity
        }
    } else {
        console.log("Creating new task...");
        const createdTask =  await TaskRepository.addTask(taskData);
        let entityActionLabel = 'CREATING_TASK'; 
        if(taskData.notes){
            entityActionLabel = 'CREATING_AND_ADDING_NOTES';
        }
        const activity = await TaskRepository.storeActivity({
            entity_type: 'TASK', 
            entity_id: createdTask.task_id, 
            action: entityActionLabel, 
            metadata: taskData
        });
        return {
            message: 'Task Created Succesfully', 
            createdTask: createdTask, 
            activity: activity
        }
    }
}

/**
 * 3. Fetch Dashboard Data
 */
async function getDashboardService(userId) {
    if (!userId) throw new Error("User ID is required");
    const getList =  await TaskRepository.getTasksByUserId(userId);
    const activity = await TaskRepository.storeActivity({
        entity_type: 'TASK', 
        entity_id: userId, 
        action: 'GETTING_TASKS_BY_USER_ID', 
        metadata: getList
    });
    return {
        message: 'Task fetched Succesfully', 
        getList: getList, 
        activity: activity
    }
}

/**
 * 4. Fetch Single Task Detail (for Edit Mode)
 */
async function getTaskDetailsService(task_id) {
    const task = await TaskRepository.getTaskById(task_id);
    if (!task) throw new Error("Task not found");
    const activity = await TaskRepository.storeActivity({
        entity_type: 'TASK', 
        entity_id: task_id, 
        action: 'GETTING_TASK_DETAILS_BY_TASK_ID', 
        metadata: task
    });
    return {
        message: 'Task details fetched Succesfully', 
        task: task, 
        activity: activity
    }
}

/**
 * 5. Delete Logic
 */
async function deleteTaskService(task_id) {
    try {
        const deleteTask =  await TaskRepository.deleteTask(task_id);
        const activity = await TaskRepository.storeActivity({
            entity_type: 'TASK', 
            entity_id: task_id, 
            action: 'DELETING_TASK', 
            metadata: deleteTask
        });
        return {
            message: 'Task deleted Succesfully', 
            task: deleteTask, 
            activity: activity
        }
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