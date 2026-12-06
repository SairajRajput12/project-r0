import pino from 'pino';

const logger = pino({
  level: 'info',
  transport: {
    target: 'pino-pretty', // dev only
    options: {
      colorize: true
    }
  }
});

export default logger;