import prisma from '../config/prisma.js';
import express from 'express';
import getUsers from '../controllers/test.controller.js';
const router = express.Router()

router.get('/db-test', getUsers)

export default router;