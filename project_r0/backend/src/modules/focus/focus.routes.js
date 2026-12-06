import express from 'express'; 
import {
  startFocusController,
  stopFocusController,
  getFocusSessionsByTaskController,
  getFocusSessionsByUserController
} from './focus.controller.js';
import { validateWebToken } from '../../shared/middleware/logger.middleware.js';
import { validate } from '../../shared/middleware/vallidation.middleware.js';
import { startFocusSession, getSessionsByUserSchema, getSessionsByTaskIdSchema } from './focus.vallidation.js'; 


const router = express.Router();

router.post('/start', validate(startFocusSession), validateWebToken, startFocusController);
router.post('/stop', validateWebToken, stopFocusController);
router.get('/sessions/user', validate(getSessionsByUserSchema, "query"), validateWebToken, getFocusSessionsByUserController);
router.get('/sessions/:taskId', validate(getSessionsByTaskIdSchema, "query"), validateWebToken, getFocusSessionsByTaskController);

export default router;