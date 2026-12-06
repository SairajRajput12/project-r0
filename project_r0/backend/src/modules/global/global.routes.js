import express from 'express';
import { healthCheckController } from './global.controller.js';

const router = express.Router();

router.get('/health', healthCheckController);

export default router;