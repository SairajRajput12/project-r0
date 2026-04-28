import prisma from '../../config/prisma.js';

/**
 * Direct Database Operations
 */
const taskPrismaService = {
    // Create
    addTask: async (data) => {
        return await prisma.task.create({ data });
    },

    // Read (Multiple)
    getTasksByUserId: async (userId) => {
        return await prisma.task.findMany({
            where: { userId: parseInt(userId) },
            include: { notes: true },
            orderBy: { created_at: 'desc' }
        });
    },

    // Read (Single)
    getTaskById: async (task_id,userId) => {
        return await prisma.task.findUnique({
            where: { task_id: parseInt(task_id), userId: parseInt(userId) },
            include: { notes: true }
        });
    },

    // Update
    updateTask: async (task_id, updateData) => {
        return await prisma.task.update({
            where: { task_id: parseInt(task_id) },
            data: updateData
        });
    },

    // Delete
    deleteTask: async (task_id,userId) => {
        return await prisma.task.delete({
            where: { task_id: parseInt(task_id), userId: userId}
        });
    }, 
    // Store the activities 
    storeActivity: async(data) => {
        return await prisma.activityLog.create({data}); 
    }
};

export default taskPrismaService;