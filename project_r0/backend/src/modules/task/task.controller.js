import taskService from "./task.service.js"; 
import jwt from 'jsonwebtoken'; 

export const taskCreationController = async (req,res,next) => {
    try{
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: "No token provided" });
        }

        // 2. Extract and Verify the token
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const authenticatedUserToken = decoded.userId;
        if (parseInt(req.body.userId) !== parseInt(authenticatedUserToken)) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized: You cannot access other users' tasks."
            });
        }

        const task = await taskService.taskAdditionOrUpdationService(req.body); 
        // Determine status code: 201 for Created, 200 for Updated
        const statusCode = req.body.task_id ? 200 : 201;
        const actionLabel = req.body.task_id ? "updated" : "created";
        res.status(statusCode).json({
            success: true,
            message: `Task ${actionLabel} successfully`,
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
        // 1. Get userId from the authenticated token (e.g., req.user)
        // instead of trusting the request body
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: "No token provided" });
        }

        // 2. Extract and Verify the token
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET); 
        // 3. Use the ID from the token
        // (Assuming your token payload has { id: 123 })
        const authenticatedUserToken = decoded.userId;
        const { userId } = req.body
        if (parseInt(userId) !== parseInt(authenticatedUserToken)) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized: You cannot access other users' tasks."
            });
        }

        const tasks = await taskService.getDashboardService(userId);
        const statusCode = (tasks.length === 0) ? 204 : 200; 
        const actionLabel = (statusCode === 204) ? 'No Task Found' : 'Task Found Succesfully'; 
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
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: "No token provided" });
        }
        // 2. Extract and Verify the token
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET); 
        // 3. Use the ID from the token
        // (Assuming your token payload has { id: 123 })
        const authenticatedUserId = decoded.userId;

        const { id } = req.params;
        const task = await taskService.getTaskDetailsService(id,authenticatedUserId);
        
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
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: "No token provided" });
        }
        // 2. Extract and Verify the token
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET); 
        // 3. Use the ID from the token
        // (Assuming your token payload has { id: 123 })
        const authenticatedUserId = decoded.userId;



        const { id } = req.params;
        await taskService.deleteTaskService(id,authenticatedUserId);
        
        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};