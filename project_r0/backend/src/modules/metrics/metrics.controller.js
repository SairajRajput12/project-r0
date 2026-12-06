import metricsService from "./metrics.service.js";

const getDashboardMetrics = async (req, res) => {
        // Call the service to get the processed data
    let userTimezone = req.body?.timezone || req.query?.timezone || 'UTC';
    try {
        Intl.DateTimeFormat(undefined, { timeZone: userTimezone });
    } catch {
        userTimezone = 'UTC';
    }
    const stats = await metricsService.getTodayMetrics(req.user.userId, userTimezone);

    // Send a success response
    return res.status(200).json({
        success: true,
        message: "Metrics retrieved successfully",
        data: stats
    });
};

export default {
    getDashboardMetrics
};