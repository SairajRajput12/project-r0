import prisma from '../../config/prisma.js'; 


const ruleRepository = {
    addRule: async(data) => {
        return await prisma.performanceRule.create({data});
    }, 
    updateRule: async([performance_id,data]) => {
        return await prisma.performanceRule.update({
            where: { id: parseInt(performance_id) },
            data: data
        });
    }, 
    getRules: async() => {
        return await prisma.performanceRule.findMany();
    }, 
    removeRule: async(id) => {
        return await prisma.performanceRule.delete({
            where: {id: parseInt(id)}
        }); 
    }
}

export default ruleRepository; 