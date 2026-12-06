import ActivityService from "./activity.service.js";

export const activityController = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.max(1, Number(req.query.limit) || 20);

        const activities = await ActivityService.getUserActivities(userId, req.query);

        if (!Array.isArray(activities) || activities.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No activities yet bro. When you are thinking to start.💀",
                count: 0,
                page,
                limit,
                pagination: {
                    page,
                    limit,
                    count: 0,
                    totalItems: 0,
                    totalPages: 0
                },
                data: []
            });
        }

        return res.status(200).json({
            success: true,
            message: "Activities searched successfully!",
            count: activities.length,
            page,
            limit,
            pagination: {
                page,
                limit,
                count: activities.length,
                totalItems: activities.length,
                totalPages: Math.ceil(activities.length / limit)
            },
            data: activities
        });
    } catch (err) {
        return next(err);
    }
};