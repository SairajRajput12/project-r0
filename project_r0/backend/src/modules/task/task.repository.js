import prisma from '../../config/prisma.js';

const normalizeTaskData = (data) => {
    const normalized = { ...data };

    if (data?.notes?.create) {
        normalized.notes = {
            ...data.notes,
            create: data.notes.create.map(note => ({
                ...note,
                userId: Number(data.userId)
            }))
        };
    }

    if (!data?.duedate) return normalized;

    const duedate = typeof data.duedate === 'string'
        ? (/^\d{4}-\d{2}-\d{2}$/.test(data.duedate)
            ? `${data.duedate}T00:00:00.000Z`
            : data.duedate)
        : data.duedate;

    const normalizedDate = new Date(duedate);
    if (Number.isNaN(normalizedDate.getTime())) {
        throw new Error('Invalid due date');
    }

    return {
        ...normalized,
        duedate: normalizedDate
    };
};

/**
 * Direct Database Operations
 */
const taskPrismaService = {
    // Create
    addTask: async (data,db=prisma) => {
        return await db.task.create({ data: normalizeTaskData(data) });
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
        return await db.task.findFirst({
            where: {
                task_id: parseInt(task_id),
                userId: parseInt(userId)
            },
            include: { notes: true }
        });
    },

    // Update
    updateTask: async (task_id, updateData, userId, db = prisma) => {
        const normalizedTaskId = parseInt(task_id);
        const normalizedUserId = parseInt(userId);

        const result = await db.task.updateMany({
            where: {
                task_id: normalizedTaskId,
                userId: normalizedUserId
            },
            data: normalizeTaskData(updateData)
        });

        if (result.count === 0) return null;

        return await db.task.findUnique({
            where: { task_id: normalizedTaskId }
        });
    },

    // Delete
    deleteTask: async (task_id,userId,db=prisma) => {
        const normalizedTaskId = parseInt(task_id);
        const normalizedUserId = parseInt(userId);

        await db.notes.deleteMany({
            where: { task_id: normalizedTaskId }
        });

        await db.focusSession.deleteMany({
            where: {
                taskId: normalizedTaskId,
                userId: normalizedUserId
            }
        });

        return await db.task.delete({
            where: { task_id: normalizedTaskId, userId: normalizedUserId }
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