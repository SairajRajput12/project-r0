import metricsRepository from "./metrics.repository.js";

const metricsService = {
    /**
     * Get a complete overview of system metrics
     */
    getDashboardStats: async () => {
        try {
            // We use Promise.all to run these queries in parallel (faster)
            const [totalUsers, totalTasks, completedTasks, pendingTasks] = await Promise.all([
                metricsRepository.showTotalLoggedInUser(),
                metricsRepository.tasksCreated(),
                metricsRepository.getCompletedTasks(),
                metricsRepository.getPendingTasks()
            ]);

            return {
                userCount: totalUsers,
                taskStats: {
                    total: totalTasks,
                    completed: completedTasks.length,
                    pending: pendingTasks.length,
                    // Example of business logic in the service layer:
                    completionRate: totalTasks > 0 
                        ? ((completedTasks.length / totalTasks) * 100).toFixed(2) + '%' 
                        : '0%'
                },
                // Returning the actual lists in case you need them for the UI
                details: {
                    completedTasks,
                    pendingTasks
                }
            };
        } catch (error) {
            console.error("Error in metricsService:", error);
            throw new Error("Could not retrieve dashboard metrics");
        }
    }
};

export default metricsService;