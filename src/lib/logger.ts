/**
 * Structured frontend logger.
 *
 * In development: pretty-prints with context prefix to the browser console.
 * In production:  silences debug/info; warn/error are emitted AND sent to
 *                 the backend /api/logs/frontend-error endpoint so they
 *                 appear in the same log stream as backend errors.
 *
 * NEVER log: passwords, tokens, full PII, form field values, payment data.
 */

const IS_DEV = import.meta.env.DEV;
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8089';

type Level = 'debug' | 'info' | 'warn' | 'error';

/** Mask email addresses: nilesh@gmail.com → n****@gmail.com */
function maskEmail(s: string): string {
  return s.replace(/([a-zA-Z0-9._%+-]{1})[a-zA-Z0-9._%+-]*(@[a-zA-Z0-9.-]+)/g, '$1****$2');
}

/** Mask phone numbers: +919876543210 → +91****3210 */
function maskPhone(s: string): string {
  return s.replace(/(\+?\d{2,4})\d{4,7}(\d{4})/g, '$1****$2');
}

function sanitizeForLog(value: unknown): string {
  if (value === undefined || value === null) return '';
  let str = typeof value === 'string' ? value : JSON.stringify(value);
  str = maskEmail(str);
  str = maskPhone(str);
  // Redact JWT-shaped strings
  str = str.replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, '[REDACTED_TOKEN]');
  return str.substring(0, 1000);
}

/** Fire-and-forget: send error to backend. Never throws. */
function remoteLog(level: 'warn' | 'error', context: string, message: string, data?: unknown) {
  try {
    const payload = {
      level: level.toUpperCase(),
      event: `frontend.${context.toLowerCase()}`,
      message: sanitizeForLog(`[${context}] ${message}`) + (data ? ` | ${sanitizeForLog(data)}` : ''),
      url: window.location.pathname,
      userAgent: navigator.userAgent.substring(0, 200),
    };
    // Use sendBeacon so it survives page unloads; fall back to fetch
    const body = JSON.stringify(payload);
    if (navigator.sendBeacon) {
      navigator.sendBeacon(`${API_BASE}/api/logs/frontend-error`, new Blob([body], { type: 'application/json' }));
    } else {
      fetch(`${API_BASE}/api/logs/frontend-error`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => { /* swallow — logging must never crash the app */ });
    }
  } catch {
    // Never let logging crash the app
  }
}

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
    if (level === 'warn')  { console.warn(prefix, message);  remoteLog('warn',  context, message, data); }
    if (level === 'error') { console.error(prefix, message); remoteLog('error', context, message, data); }
  }
}

/**
 * Create a scoped logger for a feature/component.
 * Usage: const log = createLogger('Messaging');
 */
export function createLogger(context: string) {
  return {
    debug: (msg: string, data?: unknown) => emit('debug', context, msg, data),
    info:  (msg: string, data?: unknown) => emit('info',  context, msg, data),
    warn:  (msg: string, data?: unknown) => emit('warn',  context, msg, data),
    error: (msg: string, data?: unknown) => emit('error', context, msg, data),
  };
}

/** App-level logger for global handlers. */
export const logger = createLogger('App');

/**
 * Install global JS error and unhandled rejection handlers.
 * Call once from main.tsx.
 * Never logs form values — only the error message and source location.
 */
export function installGlobalErrorHandlers() {
  window.addEventListener('error', (event) => {
    // Ignore cross-origin script errors (no useful info available)
    if (event.message === 'Script error.' && !event.filename) return;
    logger.error(`Uncaught: ${event.message}`, { file: event.filename, line: event.lineno });
  });

  window.addEventListener('unhandledrejection', (event) => {
    const msg = event.reason instanceof Error
      ? event.reason.message
      : String(event.reason);
    logger.error(`Unhandled promise rejection: ${msg}`);
  });
}

