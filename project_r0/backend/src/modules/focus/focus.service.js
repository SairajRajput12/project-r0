import prisma from '../../config/prisma.js';
import focusSessionRepository from './focus.repository.js';
import userRepository from '../auth/user.repository.js';
import taskRepository from '../task/task.repository.js';
import { AppError } from '../../shared/utils/error.js';
import { getCurrentUTCTime, getUTCDate } from '../../shared/utils/utils.js';
import metricsRepository from '../metrics/metrics.repository.js';


const FocusService = {

  /**
   * START FOCUS SESSION
   */
  startFocusSession: async (data, log) => {
    const { userId, taskId } = data;

    const startTime = new Date(getCurrentUTCTime());

    try {
      const result = await prisma.$transaction(async (tx) => {

      // Verify the task belongs to the requesting user
      const task = await taskRepository.getTaskById(Number(taskId), Number(userId), tx);
      if (!task) {
        throw new AppError(
          'Task not found or does not belong to you.',
          403
        );
      }

            const newSession =
                await focusSessionRepository.startSession(
                    {
                        userId: Number(userId),
                        taskId: Number(taskId),
                        startTime
                    },
                    tx
                );

            const focusActivity =
                await userRepository.storeUserActivityLog(
                    {
                        entity_type: "FOCUS",
                        entity_id: Number(userId),
                        action: "START_SESSION",
                        userId: Number(userId) ,
                        metadata: {
                            taskId: Number(taskId),
                            startTime: newSession.startTime, 
                            mode: data.mode || "custom"
                        }
                    },
                    tx
                );

            return {
                focusSession: newSession,
                activity: focusActivity
            };
        });

        // Transaction successfully committed
        log.info(
            {
                userId: Number(userId),
                sessionId: result.focusSession.id
            },
            "focus session started successfully"
        );

        return {
            message: "Focus session started successfully.",
            focusSession: result.focusSession,
            activity: result.activity
        };

    } catch (err) {
        log.error(
            {
                userId: Number(userId),
                error: err
            },
            "failed to start focus session"
        );

        if (err?.code === "P2002") {
            throw new AppError(
                "You already have an active focus session. Stop it before starting a new one.",
                409
            );
        }

        throw err;
    }
  },

  /**
   * STOP FOCUS SESSION
   */
  stopFocusSession: async (userId) => {

    try {
      return await prisma.$transaction(async (tx) => {
        /*
         * Find the active session.
         */
        const session =
          await focusSessionRepository.getActiveSessionByUserId(
            userId,
            tx
          );

        if (!session) {
          throw new AppError(
            'No active focus session found. Please start a session first.',
            404
          );
        }

        /*
         * Active session means endTime === null.
         *
         * Therefore this check is mostly defensive.
         */
        if (session.endTime !== null) {
          throw new AppError(
            'This focus session has already been stopped.',
            409
          );
        }

        const endTime =
          new Date(getCurrentUTCTime());

        const duration = Math.floor(
          (
            endTime.getTime() -
            new Date(session.startTime).getTime()
          ) / 1000
        );

        if (duration < 0) {
          throw new AppError(
            'Invalid session duration.',
            500
          );
        }

        /*
         * Update the active session.
         *
         * Once endTime becomes non-null,
         * the session is no longer active.
         */
        const updated =
          await focusSessionRepository.stopSession(
            session.id,
            endTime,
            duration,
            tx
          );

        if (!updated) {
          throw new AppError(
            'Failed to stop focus session. Please try again.',
            500
          );
        }

        // Update daily metrics focusDuration for the user
        const today = getUTCDate();
        await metricsRepository.updateFocusDuration(Number(userId), today, duration, tx);

        /*
         * Store activity after successful update.
         */
        const activity =
          await userRepository.storeUserActivityLog({
            entity_type: 'USER',
            entity_id: Number(userId),
            action: 'STOP_SESSION',
            userId: Number(userId), 
            metadata: {
              taskId: session.taskId,
              startTime: session.startTime,
              endTime,
              duration
            }
          }, tx);

        return {
          message: 'Focus session stopped successfully.',
          focusSession: updated,
          duration: `${Math.floor(duration / 60)}m ${duration % 60}s`,
          activity
        };
      });
    } catch (err) {
      throw err;
    }
  },


  /**
   * GET ACTIVE SESSION
   */
  getActiveFocusSession: async (userId) => {

    const session =
      await focusSessionRepository.getActiveSessionByUserId(
        userId
      );

    return {
      message: session
        ? 'Active focus session found.'
        : 'No active focus session found.',
      focusSession: session
    };
  },


  /**
   * GET USER SESSION HISTORY
   */
  getUserFocusSessions: async (userId, query = {}) => {

    const {
      page = 1,
      limit = 20,
      fromDate,
      toDate
    } = query;

    const skip = (page - 1) * limit;

    const sessions =
      await focusSessionRepository.getSessionsByUserId(
        userId,
        { skip, take: limit, fromDate, toDate }
      );

    return {
      message: 'Focus sessions fetched successfully.',
      focusSessions: sessions,
      count: sessions.length,
      page,
      limit,
      fromDate,
      toDate
    };
  },


  /**
   * GET TASK SESSION HISTORY
   */
  getTaskFocusSessions: async (taskId, query = {}) => {

    const {
      page = 1,
      limit = 20,
      fromDate,
      toDate
    } = query;

    const skip = (page - 1) * limit;

    const sessions =
      await focusSessionRepository.getSessionsByTaskId(
        taskId,
        { skip, take: limit, fromDate, toDate }
      );

    return {
      message: 'Focus sessions fetched successfully.',
      focusSessions: sessions,
      count: sessions.length,
      page,
      limit,
      fromDate,
      toDate
    };
  }

};

export default FocusService;