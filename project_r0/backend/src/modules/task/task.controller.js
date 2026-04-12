import taskService from "./task.service.js"; 


export const taskCreationController = async (req,res,next) => {
    try{
        const task = await taskService.taskAdditionOrUpdationService(req.body); 
        // Determine status code: 201 for Created, 200 for Updated
        const statusCode = req.body.task_id ? 200 : 201;
        const actionLabel = req.body.task_id ? "updated" : "created";
        res.status(statusCode).json({
            success: true,
            message: `User ${actionLabel} successfully`,
            data: task
        }); 
    }
    catch(error){
        next(error); 
    }
};

/**
 * Fetches all tasks for a specific user (Dashboard View)
*/

export const getTasksController = async (req, res, next) => {
    try {
        const { userId } = req.body; // or req.query depending on your route
        const tasks = await taskService.getDashboardService(userId);
        const statusCode = (tasks.length === 0) ? 204 : 200; 
        const actionLabel = (statusCode === 204) ? 'No Task Found' : 'Task Created Succesfully'; 
        res.status(statusCode).json({
            success: true,
            message: actionLabel, 
            count: tasks.length,
            data: tasks
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Fetches a single task by ID (for Edit Mode)
 */
export const getTaskDetailsController = async (req, res, next) => {
    try {
        const { id } = req.params;
        const task = await taskService.getTaskDetailsService(id);
        
        res.status(200).json({
            success: true,
            data: task
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Deletes a task
 */
export const deleteTaskController = async (req, res, next) => {
    try {
        const { id } = req.params;
        await taskService.deleteTaskService(id);
        
        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};