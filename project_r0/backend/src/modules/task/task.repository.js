import prisma from '../../config/prisma.js';

/**
 * Direct Database Operations
 */
const taskPrismaService = {
    // Create
    addTask: async (data,db=prisma) => {
        return await db.task.create({ data });
    },

    // Read (Multiple)
    getTasksByUserId: async (
        userId,
        { skip = 0, take = 20, fromDate, toDate } = {},
        db = prisma
    ) => {

        const where = {
            userId: Number(userId)
        };

        if (fromDate || toDate) {
            where.created_at = {};

            if (fromDate) {
                where.created_at.gte = fromDate;
            }

            if (toDate) {
                where.created_at.lte = toDate;
            }
        }

        return db.task.findMany({
            where,
            orderBy: {
                created_at: "desc"
            },
            skip,
            take
        });
    },

    // Read (Single)
    getTaskById: async (task_id,userId,db=prisma) => {
        return await db.task.findUnique({
            where: { task_id: parseInt(task_id), userId: parseInt(userId) },
            include: { notes: true }
        });
    },

    // Update
    updateTask: async (task_id, updateData,db = prisma) => {
        return await db.task.update({
            where: { task_id: parseInt(task_id) },
            data: updateData
        });
    },

    // Delete
    deleteTask: async (task_id,userId,db=prisma) => {
        return await db.task.delete({
            where: { task_id: parseInt(task_id), userId: userId}
        });
    }, 
    // Store the activities 
    storeActivity: async(data,db=prisma) => {
        const normalizedData = {
            ...data,
            entity_id: typeof data.entity_id === 'string' && /^\d+$/.test(data.entity_id)
                ? parseInt(data.entity_id, 10)
                : data.entity_id
        };
        return await db.activityLog.create({ data: normalizedData }); 
    }
};

export default taskPrismaService;