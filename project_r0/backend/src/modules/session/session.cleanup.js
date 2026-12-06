
import cron from 'node-cron';
import { deleteExpiredSessions } from './session.service.js';
import logger from '../../shared/utils/logger.js';

export const startSessionCleanup = () => {
  cron.schedule('0 * * * *', async () => {
    try {
      const deletedCount = await deleteExpiredSessions();
      logger.info(`Session cleanup completed. Deleted ${deletedCount} expired sessions.`);
    } catch (error) {
      logger.error('Session cleanup failed:', error);
    }
  });
};
