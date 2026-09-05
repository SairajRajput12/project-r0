import prisma from '../../config/prisma.js';
import {getUTCDate} from '../../shared/utils/utils.js';


const metricsRepository = {
    taskSummary: async (userId, startUTC, endUTC) => {
        const [row] = await prisma.$queryRaw`
            SELECT
                COUNT(*) FILTER (
                    WHERE status = 'COMPLETED'
                    AND updated_at >= ${startUTC}
                    AND updated_at < ${endUTC}
                ) AS "completedToday",

                COUNT(*) FILTER (
                    WHERE status = 'IN_PROGRESS'
                    AND (duedate IS NULL OR duedate >= ${endUTC})
                ) AS "pendingTasks",

                COUNT(*) FILTER (
                    WHERE status = 'IN_PROGRESS'
                    AND duedate < ${endUTC}
                ) AS "overdueTasks"

            FROM task
            WHERE "userId" = ${userId};
        `;

        return {
            completedToday: Number(row.completedToday || 0),
            pendingTasks: Number(row.pendingTasks || 0),
            overdueTasks: Number(row.overdueTasks || 0)
        };
    },
    completedFocus: async (userId, startUTC, endUTC) => {
        const result = await prisma.focusSession.aggregate({
            _sum: {
                duration: true
            },
            where: {
                userId,
                startTime: {
                    gte: startUTC,
                    lt: endUTC
                },
                endTime: {
                    not: null
                }
            }
        });

        return {
            totalDuration: result._sum.duration || 0
        };
    },
    activeSession: async (userId) => {
        return await prisma.focusSession.findFirst({
            where: {
                userId,
                endTime: null
            },
            select: {
                startTime: true
            }
        });
    },
    updateDailyMetrics: (userId, dateInput, updates,db=prisma) => {
        const date = getUTCDate(dateInput);

        // Normalize client-provided field names to match Prisma model (schema has `pendintTasks`)
        const normalizedUpdates = {};
        if (updates && typeof updates === 'object') {
            for (const [key, val] of Object.entries(updates)) {
                if (key === 'pendingTasks') {
                    normalizedUpdates['pendintTasks'] = val;
                } else {
                    normalizedUpdates[key] = val;
                }
            }
        }

        // Helper to convert update-operators into a concrete number for create
        const resolveCreateValue = (op) => {
            if (op === undefined || op === null) return 0;
            if (typeof op === 'number') return op;
            if (typeof op === 'object') {
                const inc = Number(op.increment || 0);
                const dec = Number(op.decrement || 0);
                return Math.max(0, inc - dec);
            }
            return 0;
        };

        const createValues = {
            userId,
            date,
            completedTasks: resolveCreateValue(normalizedUpdates.completedTasks) || 0,
            pendintTasks: resolveCreateValue(normalizedUpdates.pendintTasks) || 0,
            overdueTasks: typeof normalizedUpdates.overdueTasks === 'number' ? normalizedUpdates.overdueTasks : 0,
            focusDuration: typeof normalizedUpdates.focusDuration === 'number' ? normalizedUpdates.focusDuration : 0
        };

        return db.dailyMetric.upsert({
            where: {
                userId_date: {
                    userId,
                    date
                }
            },
            update: normalizedUpdates,
            create: createValues
        });
    },
    getMetricByDate: async (userId, date) => {
        return await prisma.dailyMetric.findUnique({
            where: {
                userId_date: {
                    userId,
                    date
                }
            }
        });
    }
};

export default metricsRepository;