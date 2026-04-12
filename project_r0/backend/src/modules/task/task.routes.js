import express from 'express'; 
import {taskCreationController,getTaskDetailsController,getTasksController,deleteTaskController} from './task.controller.js'; 
import { validateWebToken } from '../../shared/middleware/logger.middleware.js';
const router = express.Router(); 

router.post('/addTask',validateWebToken,taskCreationController); 
router.get('/getTaskDetails/:id',validateWebToken,getTaskDetailsController); 
router.get('/getTasks',validateWebToken,getTasksController); 
router.post('/deleteTask/:id',validateWebToken,deleteTaskController); 

export default router;