import express from "express";
import { activityController } from "./activity.controller.js";
import { validate } from "../../shared/middleware/vallidation.middleware.js";
import { validateWebToken } from "../../shared/middleware/logger.middleware.js";
import { getActivitiesByLog } from "./activity.valilidation.js";

const router = express.Router(); 

router.get('/getactivitylog', validate(getActivitiesByLog,"params"),validateWebToken,activityController);


export default router;