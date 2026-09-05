import prisma from '../../config/prisma.js';

const focusSessionRepository = {

  /**
   * Create a new focus session.
   *
   * The database constraint guarantees that a user
   * cannot have more than one active session.
   */
  startSession: async (data, db = prisma) => {
    return await db.focusSession.create({
      data: {
        userId: data.userId,
        taskId: data.taskId,
        startTime: data.startTime
      }
    });
  },


  /**
   * Get the currently active session of a user.
   */
  getActiveSessionByUserId: async (userId, db = prisma) => {
    return await db.focusSession.findFirst({
      where: {
        userId: Number(userId),
        endTime: null
      }
    });
  },


  /**
   * Stop a focus session.
   */
  stopSession: async (
    sessionId,
    endTime,
    duration,
    db = prisma
  ) => {
    return await db.focusSession.update({
      where: {
        id: Number(sessionId)
      },
      data: {
        endTime,
        duration
      }
    });
  },


  /**
   * Get all sessions belonging to a task.
   */
  getSessionsByTaskId: async (taskId, { skip = 0, take = 20, fromDate, toDate } = {}, db = prisma) => {
    const where = {
      taskId: Number(taskId)
    };
    
    if (fromDate || toDate) {
      where.startTime = {};
      if (fromDate) {
        where.startTime.gte = fromDate;
      }
      if (toDate) {
        where.startTime.lte = toDate;
      }
    }
    
    return await db.focusSession.findMany({
      where,
      orderBy: {
        startTime: 'desc'
      },
      skip,
      take
    });
  },


  /**
   * Get all sessions belonging to a user.
   */
  getSessionsByUserId: async (userId, { skip = 0, take = 20, fromDate, toDate } = {}, db = prisma) => {
    const where = {
      userId: Number(userId)
    };
    
    if (fromDate || toDate) {
      where.startTime = {};
      if (fromDate) {
        where.startTime.gte = fromDate;
      }
      if (toDate) {
        where.startTime.lte = toDate;
      }
    }
    
    return await db.focusSession.findMany({
      where,
      orderBy: {
        startTime: 'desc'
      },
      skip,
      take
    });
  },


  /**
   * Get one session by ID.
   */
  getSessionById: async (sessionId, db = prisma) => {
    return await db.focusSession.findUnique({
      where: {
        id: Number(sessionId)
      }
    });
  }

};

export default focusSessionRepository;