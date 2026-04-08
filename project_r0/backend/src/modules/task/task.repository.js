import prisma from '../../config/prisma.js'; 


// prisma function for getting task 
const getTaskByUserId = async(userId) => {
    return prisma.task.findMany({where: {userId}})
}

// prisma function for adding the task 
const addTask = async(data) => {
    return prisma.task.create({data}); 
}

// prisma function to delete the task 
// Delete a task by its ID
const deleteTask = async (task_id) => {
    return prisma.task.delete({
        where: { task_id: task_id } // Changed 'task_id' to 'id' assuming standard naming
    });
};

// Update a task by its ID
const updateTask = async (task_id, updateData) => {
    return prisma.task.update({
        where: { task_id: task_id },
        data: updateData // This was missing in your snippet
    }); 
};
export default {getTaskByUserId, addTask, deleteTask,updateTask}; 