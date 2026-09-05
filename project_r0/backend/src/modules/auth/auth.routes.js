import express from 'express'; 
import { authRateLimiter } from '../../shared/middleware/rateLimit.middleware.js';
import {registerController,loginController} from './auth.controller.js'; 
import { createUserSchema } from './auth.vallidations.js';
import { validate } from '../../shared/middleware/vallidation.middleware.js';


const router = express.Router(); 


router.post('/register',validate(createUserSchema),authRateLimiter,registerController); 
router.post('/login', validate(createUserSchema),authRateLimiter,loginController);

export default router;