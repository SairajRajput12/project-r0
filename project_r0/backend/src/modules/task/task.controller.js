import taskService from "./task.service.js"; 

export const taskCreationController = async (req,res,next) => {
    const userId = req.user.userId;
    const taskData = {
        ...req.validated.body,
        userId
    };
    const task = await taskService.taskAdditionOrUpdationService(taskData, userId); 
    // Determine status code: 201 for Created, 200 for Updated
    const statusCode = taskData.task_id ? 200 : 201;
    const actionLabel = taskData.task_id ? "updated" : "created";
    res.status(statusCode).json({
        success: true,
        message: `Task ${actionLabel} successfully`,
        data: task
    }); 
};

/**
 * Fetches all tasks for a specific user (Dashboard View)
*/

export const getTasksController = async (req, res, next) => {
    const query = req.validated.query;
    const tasks = await taskService.getDashboardService(req.user.userId, query);
    const page = Number(query.page || 1);
    const limit = Number(query.limit || 20);
    const totalItems = tasks ? tasks.length : 0;
    const totalPages = totalItems > 0 ? Math.ceil(totalItems / limit) : 0;
    
    if (!tasks || tasks.length === 0) {
        return res.status(200).json({
            success: true,
            message: 'No tasks? Bro, it is giving empty 💀',
            count: 0,
            page,
            limit,
            pagination: {
                page,
                limit,
                count: 0,
                totalItems: 0,
                totalPages: 0
            },
            data: []
        });
    }
    
    res.status(200).json({
        success: true,
        message: 'Tasks loaded. We are so back 🔥',
        count: totalItems,
        page,
        limit,
        pagination: {
            page,
            limit,
            count: totalItems,
            totalItems,
            totalPages
        },
        data: tasks
    });
};

/**
 * Fetches a single task by ID (for Edit Mode)
 */
export const getTaskDetailsController = async (req, res, next) => {
    const { id } = req.params;
    const task = await taskService.getTaskDetailsService(id,req.user.userId);
    
    if (!task) {
        return res.status(204).json({
            success: true,
            message: 'No tasks? Bro, its giving empty 💀'
        });
    }
        
    res.status(200).json({
        success: true,
        data: task
    });
};

/**
 * Deletes a task
 */
export const deleteTaskController = async (req, res, next) => {
    const { id } = req.params;
    await taskService.deleteTaskService(id,req.user.userId);
        
    res.status(200).json({
        success: true,
        message: "Task deleted successfully"
    });
};