export const toUserDTO = (user) => {
    const { password, recovery_key, updated_at, ...publicUser } = user;
    return publicUser;
};

export const toActivityDTO = (activity) => {
    return {
        id: activity.id,
        type: activity.metric_type,
        timestamp: activity.created_at
    };
};

