import TaskRepository from './task.repository.js';
import metricsRepository from '../metrics/metrics.repository.js';
import { getUTCDate } from '../../shared/utils/utils.js';
import {AppError} from '../../shared/utils/error.js'
import prisma from '../../config/prisma.js'; 

/**
 * 2. Main Logic: Addition or Updation Flow
 */
async function taskAdditionOrUpdationService(taskData) {

    // If task_id is present, we update. Otherwise, we create.
    return await prisma.$transaction(async (tx) => {

        if (taskData.task_id) {
            const { task_id, ...updates } = taskData;

            const existingTask = await TaskRepository.getTaskById(task_id, updates?.userId, tx);
            if (!existingTask) {
                throw new AppError(`Task with ID ${task_id} not found.`, 404);
            }

            const updatedTask = await TaskRepository.updateTask(task_id, updates, tx);

            const today = getUTCDate();

            await TaskRepository.storeActivity({
                entity_type: 'TASK',
                entity_id: task_id,
                action: 'UPDATING_TASK',
                metadata: taskData
            }, tx);

            if (existingTask.status !== 'COMPLETED' && updates.status === 'COMPLETED') {
                await metricsRepository.updateDailyMetrics(taskData.userId, today, {
                    completedTasks: { increment: 1 },
                    pendintTasks: { decrement: 1 }
                }, tx);
            }

            if (existingTask.status === 'COMPLETED' && updates.status !== 'COMPLETED') {
                await metricsRepository.updateDailyMetrics(taskData.userId, today, {
                    completedTasks: { decrement: 1 },
                    pendintTasks: { increment: 1 }
                }, tx);
            }
            

            return {
                message: 'Task updated successfully!',
                updatedTask
            };

        } else {

            const createdTask = await TaskRepository.addTask(taskData, tx);
            const today = getUTCDate();

            if (taskData.status === 'COMPLETED') {
                await metricsRepository.updateDailyMetrics(taskData.userId, today, {
                    completedTasks: { increment: 1 }
                }, tx);
            } else {
                await metricsRepository.updateDailyMetrics(taskData.userId, today, {
                    pendintTasks: { increment: 1 }
                }, tx);
            }

            await TaskRepository.storeActivity({
                entity_type: 'TASK',
                entity_id: createdTask.task_id,
                action: 'CREATING_TASK',
                metadata: taskData
            }, tx);
            return {
                message: 'Task Created Successfully',
                createdTask
            };
        }
    });

}

/**
 * 3. Fetch Dashboard Data
 */
async function getDashboardService(userId, query){
    const {
        page,
        limit,
        fromDate,
        toDate
    } = query;

    const skip = (page - 1) * limit;

    return TaskRepository.getTasksByUserId(
        userId,
        {
            skip,
            take: limit,
            fromDate,
            toDate
        }
    );
};
/**
 * 4. Fetch Single Task Detail
 */
async function getTaskDetailsService(task_id, authenticatedUserId) {
    if (!task_id) throw new AppError("Task ID is required", 400);

    const task = await TaskRepository.getTaskById(task_id, authenticatedUserId);
    
    return {
        message: 'Task details fetched successfully', 
        task
    };
}

/**
 * 5. Delete Logic
 */
async function deleteTaskService(task_id, userId) {
    if (!task_id) throw new AppError("Task ID is required", 400);

    return await prisma.$transaction(async (tx) => {
        const existingTask = await TaskRepository.getTaskById(task_id, userId, tx);
        if (!existingTask) {
            throw new AppError("Hey,No Tasks found to delete.", 404); // 404 Not Found
        }

        const today = getUTCDate();
        const deleteTask = await TaskRepository.deleteTask(task_id, userId, tx);

        if (existingTask.status === 'COMPLETED') {
            await metricsRepository.updateDailyMetrics(userId, today, {
                completedTasks: { decrement: 1 }
            },tx);
        } else {
            await metricsRepository.updateDailyMetrics(userId, today, {
                pendintTasks: { decrement: 1 }
            },tx);
        }
        
        const activity = await TaskRepository.storeActivity({
            entity_type: 'TASK', 
            entity_id: task_id, 
            action: 'DELETING_TASK', 
            metadata: { deletedAt: new Date().toISOString() }
        },tx);


        return {
            message: 'Task deleted successfully', 
            task: deleteTask, 
            activity
        };
    }); 
}

export default {
    taskAdditionOrUpdationService,
    getDashboardService,
    getTaskDetailsService,
    deleteTaskService
};