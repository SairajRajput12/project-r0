import express from 'express'; 
import { validateWebToken } from '../../shared/middleware/logger.middleware.js';
const router = express.Router(); 
import getDashboardMetrics from './metrics.controller.js'; 

router.get('/getDashBoardData',validateWebToken,getDashboardMetrics.getDashboardMetrics); 


export default router;