import pino from 'pino';

export const logger = pino({
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
      singleLine: false,
      levelFirst: true,
    },
  },
  level: process.env.LOG_LEVEL || 'info',
});

export const createLogger = (module: string) => {
  return logger.child({ module });
};
