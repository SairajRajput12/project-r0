import metricsService from "./metrics.service.js";

const getDashboardMetrics = async (req, res) => {
    try {
        // Call the service to get the processed data
        const stats = await metricsService.getDashboardStats();

        // Send a success response
        return res.status(200).json({
            success: true,
            message: "Metrics retrieved successfully",
            data: stats
        });
    } catch (error) {
        // Log the error for the developer
        console.error("Controller Error:", error.message);

        // Send a clean error message to the client
        return res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

export default {
    getDashboardMetrics
};