import prisma from "../../config/prisma.js";

const ActivityRepository = {
    getActivitiesByUserId : async (userId, { skip = 0, take = 20, fromDate, toDate, activity_type } = {}, db = prisma) => {
        const where = {
            userId: Number(userId)
        };
        if (fromDate || toDate) {
            where.timestamp = {};

            if (fromDate) {
                const startOfDate = new Date(fromDate); 
                where.timestamp.gte = startOfDate;
            }

            if (toDate) {
                const endOfDate = new Date(toDate);
                endOfDate.setHours(23, 59, 59, 999);
                where.timestamp.lte = endOfDate;
            }
        }

        if(activity_type){
            where.entity_type = activity_type; 
        }
        return db.activityLog.findMany({
            where,
            orderBy: {
                timestamp: "desc"
            },
            skip: Number(skip),
            take: Number(take)
        });
    }
}

export default ActivityRepository; 