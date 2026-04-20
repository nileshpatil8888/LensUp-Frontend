/**
 * Structured frontend logger.
 *
 * In development: pretty-prints with context prefix to the browser console.
 * In production:  silences debug/info; only warn/error are emitted.
 *                 Swap the `prodTransport` function to forward to a log
 *                 aggregator (e.g. Datadog RUM, Sentry) in the future.
 */

const IS_DEV = import.meta.env.DEV;

type Level = 'debug' | 'info' | 'warn' | 'error';

function emit(level: Level, context: string, message: string, data?: unknown) {
  const prefix = `[${context}]`;
  if (IS_DEV) {
    switch (level) {
      case 'debug': console.debug(prefix, message, ...(data !== undefined ? [data] : [])); break;
      case 'info':  console.info(prefix, message,  ...(data !== undefined ? [data] : [])); break;
      case 'warn':  console.warn(prefix, message,  ...(data !== undefined ? [data] : [])); break;
      case 'error': console.error(prefix, message, ...(data !== undefined ? [data] : [])); break;
    }
  } else {
    // Production: only warn/error
    if (level === 'warn')  console.warn(prefix, message);
    if (level === 'error') console.error(prefix, message, ...(data !== undefined ? [data] : []));
  }
}

/**
 * Create a scoped logger for a feature/component.
 * Usage: const log = createLogger('Messaging');
 *        log.info('conversation loaded', { count: 5 });
 */
export function createLogger(context: string) {
  return {
    debug: (msg: string, data?: unknown) => emit('debug', context, msg, data),
    info:  (msg: string, data?: unknown) => emit('info',  context, msg, data),
    warn:  (msg: string, data?: unknown) => emit('warn',  context, msg, data),
    error: (msg: string, data?: unknown) => emit('error', context, msg, data),
  };
}

/** Default app-level logger when no specific context is needed. */
export const logger = createLogger('App');
