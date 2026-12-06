import prisma from '../../config/prisma.js'; 


const notesRepository = {
    addNote: async(data,db=prisma) => {
        return await db.notes.create({data}); 
    }, 
    updateNote: async(note_id,data,userId,db=prisma) => {
        return await db.notes.update({
            where: {
                id: parseInt(note_id),
                userId: parseInt(userId)
            },
            data: data
        });
    }, 
    getNotesByTaskId: async(task_id, userId, { skip = 0, take = 20, fromDate, toDate } = {}, db=prisma) => {
        const where = {
            task_id: parseInt(task_id),
            userId: parseInt(userId)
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
        
        return await db.notes.findMany({
            where,
            orderBy: { created_at: 'desc' },
            skip,
            take
        });
    }, 
    getNoteById: async(note_id,userId,db=prisma) => {
        return await db.notes.findFirst({
            where: {
                id: parseInt(note_id),
                userId: parseInt(userId)
            }
        }); 
    },
    deleteNote: async(note_id,userId,db=prisma) => {
        return await db.notes.delete({
            where: {
                id: parseInt(note_id),
                userId: parseInt(userId)
            }
        }); 
    }, 
    storeActivity: async(data,db=prisma) => {
        const normalizedData = {
            ...data,
            entity_id: typeof data.entity_id === 'string' && /^\d+$/.test(data.entity_id)
                ? parseInt(data.entity_id, 10)
                : data.entity_id
        };
        return await db.activityLog.create({ data: normalizedData });
    }
}

export default notesRepository;