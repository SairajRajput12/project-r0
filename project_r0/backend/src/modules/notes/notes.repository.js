import prisma from '../../config/prisma.js'; 


const notesRepository = {
    addNote: async(data) => {
        return await prisma.notes.create({data}); 
    }, 
    updateNote: async(note_id,data) => {
        return await prisma.notes.update({
            where: { id: parseInt(note_id) },
            data: data
        });
    }, 
    getNotesByTaskId: async(task_id) => {
        return await prisma.notes.findMany({
            where: {task_id: parseInt(task_id)},
            orderBy: { created_at: 'desc' }
        });
    }, 
    getNoteById: async(note_id) => {
        return await prisma.notes.findUnique({
            where: {id: parseInt(note_id)}
        }); 
    },
    deleteNote: async(note_id) => {
        return await prisma.notes.delete({
            where: {id: parseInt(note_id)}
        }); 
    }, 
    storeActivity: async(data) => {
        return await prisma.activityLog.create({data});
    }
}

export default notesRepository; 