import prisma from '../../config/prisma.js';
import { getUTCDate } from '../../shared/utils/utils.js';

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
      completedToday: Number(row?.completedToday || 0),
      pendingTasks: Number(row?.pendingTasks || 0),
      overdueTasks: Number(row?.overdueTasks || 0)
    };
  },

  completedFocus: async (userId, startUTC, endUTC) => {
    const result = await prisma.focusSession.aggregate({
      _sum: { duration: true },
      where: {
        userId,
        startTime: { gte: startUTC, lt: endUTC },
        endTime: { not: null }
      }
    });

    return {
      totalDuration: Number(result?._sum?.duration || 0)
    };
  },

  activeSession: async (userId) => {
    return await prisma.focusSession.findFirst({
      where: { userId, endTime: null },
      select: { startTime: true }
    });
  },

  syncDailyMetrics: async (userId, dateInput, db = prisma) => {
    const date = getUTCDate(dateInput);
    const nextDay = new Date(date.getTime() + 24 * 60 * 60 * 1000);

    const [taskSummary, focusSummary] = await Promise.all([
      db.$queryRaw`
        SELECT
          COUNT(*) FILTER (
            WHERE status = 'COMPLETED'
            AND updated_at >= ${date}
            AND updated_at < ${nextDay}
          ) AS "completedToday",

          COUNT(*) FILTER (
            WHERE status = 'IN_PROGRESS'
            AND (duedate IS NULL OR duedate >= ${nextDay})
          ) AS "pendingTasks",

          COUNT(*) FILTER (
            WHERE status = 'IN_PROGRESS'
            AND duedate < ${nextDay}
          ) AS "overdueTasks"
        FROM task
        WHERE "userId" = ${userId};
      `,
      db.focusSession.aggregate({
        _sum: { duration: true },
        where: {
          userId,
          startTime: { gte: date, lt: nextDay },
          endTime: { not: null }
        }
      })
    ]);

    const row = Array.isArray(taskSummary) ? taskSummary[0] : taskSummary;

    const payload = {
      completedTasks: Number(row?.completedToday || 0),
      pendingTasks: Number(row?.pendingTasks || 0),
      overdueTasks: Number(row?.overdueTasks || 0),
      focusDuration: Number(focusSummary?._sum?.duration || 0)
    };

    return await db.dailyMetric.upsert({
      where: {
        userId_date: { userId, date }
      },
      update: payload,
      create: {
        userId,
        date,
        ...payload
      }
    });
  },

  updateDailyMetrics: (userId, dateInput, updates, db = prisma) => {
    const date = getUTCDate(dateInput);

    const normalizedUpdates = {};
    if (updates && typeof updates === 'object') {
      for (const [key, val] of Object.entries(updates)) {
        if (key === 'pendingTasks' || key === 'pendintTasks') {
          normalizedUpdates.pendingTasks = val;
        } else if (key === 'overdueTasks') {
          normalizedUpdates.overdueTasks = val;
        } else {
          normalizedUpdates[key] = val;
        }
      }
    }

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
      pendingTasks: resolveCreateValue(normalizedUpdates.pendingTasks) || 0,
      overdueTasks: resolveCreateValue(normalizedUpdates.overdueTasks) || 0,
      focusDuration:
        typeof normalizedUpdates.focusDuration === 'number'
          ? normalizedUpdates.focusDuration
          : 0
    };

    return db.dailyMetric.upsert({
      where: {
        userId_date: { userId, date }
      },
      update: normalizedUpdates,
      create: createValues
    });
  },

  getMetricByDate: async (userId, date) => {
    const key = getUTCDate(date);
    return await prisma.dailyMetric.findUnique({
      where: {
        userId_date: {
          userId,
          date: key
        }
      }
    });
  },

  getMetricsAfterDate: async (userId, dateInput) => {
    const date = getUTCDate(dateInput);
    return await prisma.dailyMetric.findMany({
      where: {
        userId,
        date: { gte: date }
      },
      orderBy: { date: 'asc' }
    });
  },
  updateFocusDuration: async (userId, dateInput, secondsToAdd = 0, db = prisma) => {
        const date = getUTCDate(dateInput);
        const inc = Number(secondsToAdd) || 0;

        return await db.dailyMetric.upsert({
            where: {
                userId_date: {
                    userId,
                    date
                }
            },
            update: {
                focusDuration: { increment: inc }
            },
            create: {
                userId,
                date,
                completedTasks: 0,
                pendingTasks: 0,
                overdueTasks: 0,
                focusDuration: inc
            }
        });
    }
};

export default metricsRepository;