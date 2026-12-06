import  ActivityRepository  from "./activity.repository.js";
import { getUTCDate } from '../../shared/utils/utils.js';
import {AppError} from '../../shared/utils/error.js'
import prisma from '../../config/prisma.js'; 

const ActivityService = {
    getUserActivities : async (userId, { page = 1, limit = 20, fromDate, toDate, activity_type } = {}) => {
        if(!userId){
            throw new AppError('User ID Not Present',400); 
        }
        const skip = (page - 1) * limit;
        return ActivityRepository.getActivitiesByUserId(userId, { skip, take: limit, fromDate, toDate, activity_type });
    }
}


export default ActivityService;; 