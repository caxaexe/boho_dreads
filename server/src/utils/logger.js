import fs from 'node:fs';
import path from 'node:path';

const LOGS_DIR = path.resolve(process.cwd(), 'logs');
const APP_LOG_PATH = path.join(LOGS_DIR, 'app.log');
const ERROR_LOG_PATH = path.join(LOGS_DIR, 'error.log');

const SENSITIVE_KEYS = new Set([
  'password',
  'pass',
  'smtp_pass',
  'token',
  'jwt',
  'authorization',
  'secret',
  'jwt_secret',
]);

function ensureLogsDir() {
  try {
    fs.mkdirSync(LOGS_DIR, { recursive: true });
  } catch {
    // Если директорию создать не удалось (например, права ФС), не роняем сервер
  }
}

function sanitizeValue(val, depth = 0) {
  if (val === null || val === undefined) return val;
  if (depth > 4) return '[MaxDepth]';

  if (val instanceof Error) {
    return {
      name: val.name,
      message: val.message,
      code: val.code,
      stack: val.stack,
    };
  }

  if (Array.isArray(val)) {
    return val.map((item) => sanitizeValue(item, depth + 1));
  }

  if (typeof val === 'object') {
    const clean = {};
    for (const [key, value] of Object.entries(val)) {
      if (SENSITIVE_KEYS.has(String(key).toLowerCase())) {
        clean[key] = '[REDACTED]';
      } else {
        clean[key] = sanitizeValue(value, depth + 1);
      }
    }
    return clean;
  }

  return val;
}

function formatMeta(meta) {
  if (!meta || Object.keys(meta).length === 0) return '';
  try {
    return ' ' + JSON.stringify(sanitizeValue(meta));
  } catch {
    return '';
  }
}

function writeLog(level, category, message, meta = {}) {
  ensureLogsDir();

  const timestamp = new Date().toISOString();
  const safeCategory = String(category || 'APP').toUpperCase();
  const line = `[${timestamp}] [${level}] [${safeCategory}] ${message}${formatMeta(meta)}\n`;

  if (level === 'ERROR') {
    console.error(line.trimEnd());
  } else if (level === 'WARN') {
    console.warn(line.trimEnd());
  } else {
    console.log(line.trimEnd());
  }

  try {
    fs.appendFileSync(APP_LOG_PATH, line, 'utf8');
    if (level === 'ERROR' || level === 'WARN') {
      fs.appendFileSync(ERROR_LOG_PATH, line, 'utf8');
    }
  } catch {
  }
}

export const logger = {
  info(category, message, meta) {
    writeLog('INFO', category, message, meta);
  },
  warn(category, message, meta) {
    writeLog('WARN', category, message, meta);
  },
  error(category, message, meta) {
    writeLog('ERROR', category, message, meta);
  },

  // Готовые методы под твои три задачи
  apiError(message, meta) {
    writeLog('ERROR', 'API', message, meta);
  },
  mailInfo(message, meta) {
    writeLog('INFO', 'MAIL', message, meta);
  },
  mailError(message, meta) {
    writeLog('ERROR', 'MAIL', message, meta);
  },
  authSuccess(message, meta) {
    writeLog('INFO', 'AUTH', message, meta);
  },
  authFail(message, meta) {
    writeLog('WARN', 'AUTH', message, meta);
  },
};
