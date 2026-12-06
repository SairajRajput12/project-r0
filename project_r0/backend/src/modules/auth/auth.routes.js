import express from 'express'; 
import { authRateLimiter } from '../../shared/middleware/rateLimit.middleware.js';
import {registerController,loginController,updateMetadataController, logoutController, getCurrentUserController} from './auth.controller.js'; 
import { createUserSchema,updateMetadataSchema } from './auth.vallidations.js';
import { validate } from '../../shared/middleware/vallidation.middleware.js';
// import { validateWebToken } from '../../shared/middleware/logger.middleware.js';
import { validateWebSession } from '../../shared/middleware/session.middleware.js';


const router = express.Router(); 


router.post('/register',validate(createUserSchema),authRateLimiter,registerController); 
router.post('/login', validate(createUserSchema),authRateLimiter,loginController);
router.patch('/metadata',validate(updateMetadataSchema), authRateLimiter, validateWebSession, updateMetadataController);
router.get('/me', validateWebSession, getCurrentUserController);
router.post('/logout', validateWebSession, logoutController);
export default router;