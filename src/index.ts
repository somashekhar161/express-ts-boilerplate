import app from './app';
import { env } from './env';
import logger from './common/logger/logger';

const server = app.listen(env.PORT, () => {
  logger.info(`Server running at http://localhost:${env.PORT}`);
  logger.info(`API docs at    http://localhost:${env.PORT}/docs`);
});

function shutdown(signal: string) {
  logger.info(`${signal} received — starting graceful shutdown`);
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
  // Force exit if server hasn't closed within 10s
  setTimeout(() => {
    logger.error('Graceful shutdown timed out — forcing exit');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
