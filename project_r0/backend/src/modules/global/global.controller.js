import { systemIsReady } from "./global.service.js";

export const healthCheckController = (req,res,next) => {
    res.status(200).json(systemIsReady()); 
}