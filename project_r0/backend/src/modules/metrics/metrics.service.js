import metricsRepository from "./metrics.repository.js";
import { getTodayUTCStart, getUTCDate } from "../../shared/utils/utils.js";
import {AppError} from '../../shared/utils/error.js';
// ── Helper ────────────────────────────────────────────────
const metricsService = {

  // ── Compute Focus Time ────────────────────────────────
  computeFocusTime: (baseDuration = 0, startTime) => {
    let total = baseDuration ?? 0;   // ✅ guard null/undefined baseDuration

    if (!startTime) return total;

    const now   = Date.now();
    const start = new Date(startTime).getTime();

    // ✅ Guard invalid date
    if (isNaN(start)) return total;

    // ✅ Guard future startTime
    if (start > now) return total;

    const elapsed    = Math.max(0, Math.floor((now - start) / 1000));
    const MAX_SESSION = 4 * 3600;    // 4 hours cap

    return total + Math.min(elapsed, MAX_SESSION);
  },

  // ── Dashboard Stats ───────────────────────────────────
  getDashboardStats: async (userId, userTimezone = 'UTC') => {

    // ✅ 422 — missing userId
    if (!userId) throw new AppError('User ID is required', 422);

    // ✅ 422 — invalid timezone
    try {
      Intl.DateTimeFormat(undefined, { timeZone: userTimezone });
    } catch {
      throw new AppError(`Invalid timezone: "${userTimezone}"`, 422);
    }

    const { startUTC, endUTC } = getTodayUTCStart(userTimezone);

    // ✅ 500 — parallel fetch with proper error context
    let taskSummary, focusSummary, activeSession;
    try {
      [taskSummary, focusSummary, activeSession] = await Promise.all([
        metricsRepository.taskSummary(userId, startUTC, endUTC),
        metricsRepository.completedFocus(userId, startUTC, endUTC),
        metricsRepository.activeSession(userId)
      ]);
    } catch (err) {
      throw new AppError(
        'Failed to fetch dashboard metrics. Please try again.',
        500
      );
    }

    // ✅ 404 — no task data found for user
    if (!taskSummary) {
      throw new AppError(
        'No metrics found for this user. Start completing tasks to see stats.',
        404
      );
    }

    const focusTime = metricsService.computeFocusTime(
      focusSummary?.totalDuration,
      activeSession?.startTime
    );

    // ✅ human readable focus time
    const focusHours   = Math.floor(focusTime / 3600);
    const focusMins    = Math.floor((focusTime % 3600) / 60);
    const focusDisplay = focusHours > 0
      ? `${focusHours}h ${focusMins}m`
      : `${focusMins}m`;

    return {
      taskStats: {
        tasksCompletedToday: taskSummary.completedToday  ?? 0,
        overdueTasks:        taskSummary.overdueTasks    ?? 0,
        pendingTasks:        taskSummary.pendingTasks    ?? 0,
        focusTimeSeconds:    focusTime,
        focusTimeDisplay:    focusDisplay,                
        hasActiveSession:    !!activeSession,             
      }
    };
  },
  getTodayMetrics: async (userId, userTimezone = 'UTC') => {
    const { startUTC } = getTodayUTCStart(userTimezone);
  
    let metrics;
    try {
      const dateKey = getUTCDate(startUTC);
      metrics = await metricsRepository.getMetricByDate(userId, dateKey);
    } catch (err) {
      throw new AppError(
        'Failed to fetch today\'s metrics. Please try again.',
        500
      );
    }
  
    if (metrics === null) {
      const dateKey = getUTCDate(startUTC);
      metrics = await metricsRepository.syncDailyMetrics(userId, dateKey);
    }
  
    return metrics ?? {
      completedTasks: 0,
      pendingTasks: 0,
      overdueTasks: 0,
      focusDuration: 0,
      message: 'No activity recorded today yet.'
    };
  }
};

export default metricsService;