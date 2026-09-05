import express from 'express'; 
import {taskCreationController,getTaskDetailsController,getTasksController,deleteTaskController} from './task.controller.js'; 
import { validateWebToken } from '../../shared/middleware/logger.middleware.js';
import { validate } from '../../shared/middleware/vallidation.middleware.js';
import { addOrUpdateTask, getTaskSchema, deleteTask,getTasksSchema as tasksOnUserId } from './task.schema.js';
const router = express.Router(); 

router.post('/addTask',validate(addOrUpdateTask),validateWebToken,taskCreationController); 
router.get('/getTaskDetails/:id',validate(getTaskSchema,"params"),validateWebToken,getTaskDetailsController); 
router.get('/getTasks',validate(tasksOnUserId, "query"),validateWebToken,getTasksController);
router.post('/deleteTask/:id',validate(deleteTask,"params"),validateWebToken,deleteTaskController); 

export default router;