import prisma from '../../config/prisma.js';

const metricsRepository = {
    showTotalLoggedInUser: async () => {
        return await prisma.user.count();
    }, 
    tasksCreated: async () => {
        return await prisma.task.count(); 
    }, 
    getCompletedTasks: async () => {
        return await prisma.task.findMany({
            where: { status: 'Closed' } // Added curly braces here
        }); 
    }, 
    getPendingTasks: async () => {
        return await prisma.task.findMany({
            where: { status: 'Ongoing' } // Added curly braces here
        });
    }
};

export default metricsRepository;