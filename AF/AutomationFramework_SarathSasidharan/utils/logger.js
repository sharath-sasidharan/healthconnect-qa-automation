/**
 * Logger Utility
 * Centralized logging for test automation
 * Can be enhanced with Winston when package is available
 */

class Logger {
    constructor() {
        this.logLevel = process.env.LOG_LEVEL || 'info';
        this.levels = { error: 0, warn: 1, info: 2, debug: 3 };
    }

    _shouldLog(level) {
        return this.levels[level] <= this.levels[this.logLevel];
    }

    _formatMessage(level, message, data = null) {
        const timestamp = new Date().toISOString();
        const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
        return data ? `${prefix} ${message} ${JSON.stringify(data)}` : `${prefix} ${message}`;
    }

    error(message, error = null) {
        if (this._shouldLog('error')) {
            console.error(this._formatMessage('error', message, error));
        }
    }

    warn(message, data = null) {
        if (this._shouldLog('warn')) {
            console.warn(this._formatMessage('warn', message, data));
        }
    }

    info(message, data = null) {
        if (this._shouldLog('info')) {
            console.log(this._formatMessage('info', message, data));
        }
    }

    debug(message, data = null) {
        if (this._shouldLog('debug')) {
            console.log(this._formatMessage('debug', message, data));
        }
    }

    step(stepNumber, description) {
        this.info(`Step ${stepNumber}: ${description}`);
    }
}

module.exports = new Logger();
