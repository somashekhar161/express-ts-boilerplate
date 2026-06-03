import path from 'node:path';
import os from 'node:os';
import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import { env } from '../../env';
import { getRequestId } from '../context/request-context';

const LOGS_DIR = path.resolve(process.cwd(), 'logs');

const defaultMeta = {
  app: {
    version: env.APP_VERSION,
    env: env.NODE_ENV,
  },
  system: {
    hostname: os.hostname(),
    platform: os.platform(),
    arch: os.arch(),
    totalRam: `${Math.round(os.totalmem() / 1024 / 1024)}MB`,
  },
};

const dynamicMeta = winston.format((info) => {
  info.freeRam = `${Math.round(os.freemem() / 1024 / 1024)}MB`;
  const requestId = getRequestId();
  if (requestId) info.requestId = requestId;
  return info;
});

const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  dynamicMeta(),
  winston.format.json()
);

const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  dynamicMeta(),
  winston.format.printf(({ timestamp, level, message, stack, freeRam, ...meta }) => {
    let log = `[${timestamp}] [${level}]: ${message} | freeRam: ${freeRam}`;
    if (Object.keys(meta).length) log += `\n${JSON.stringify(meta, null, 2)}`;
    if (stack) log += `\n${stack}`;
    return log;
  })
);

const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  format: fileFormat,
  defaultMeta,
  transports: [
    ...(env.NODE_ENV !== 'production'
      ? [new winston.transports.Console({ format: consoleFormat })]
      : []),

    new DailyRotateFile({
      filename: path.join(LOGS_DIR, 'error-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      maxSize: '10m',
      maxFiles: '30d',
      zippedArchive: true,
    }),

    new DailyRotateFile({
      filename: path.join(LOGS_DIR, 'combined-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '14d',
      zippedArchive: true,
    }),
  ],
});

export default logger;
