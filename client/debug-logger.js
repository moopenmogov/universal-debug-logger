/**
 * Universal Debug Logger - Client Library
 * 
 * A lightweight client-side logging utility that sends structured logs
 * to a centralized debug logging API. Works in any JavaScript environment:
 * browsers, Node.js, React Native, Word add-ins, etc.
 * 
 * Usage:
 *   debugLog('INFO', 'User clicked login button', { userId: 123 });
 *   debugLog('ERROR', 'Failed to save data', { error: err.message });
 * 
 * @version 1.0.0
 */

(function(global) {
    'use strict';
    
    // Configuration (can be overridden)
    let config = {
        apiBaseUrl: 'http://localhost:3001/api/debug',
        component: 'CLIENT',
        enableConsoleLogging: true,
        enableRemoteLogging: true,
        timeout: 5000,
        retryAttempts: 1
    };

    /**
     * Configure the debug logger
     * @param {object} options - Configuration options
     * @param {string} options.apiBaseUrl - Base URL for the debug API
     * @param {string} options.component - Default component name for logs
     * @param {boolean} options.enableConsoleLogging - Enable console fallback logging
     * @param {boolean} options.enableRemoteLogging - Enable remote API logging
     * @param {number} options.timeout - Request timeout in milliseconds
     * @param {number} options.retryAttempts - Number of retry attempts for failed requests
     */
    function configureDebugLogger(options) {
        config = { ...config, ...options };
    }

    /**
     * Universal debug logging function
     * 
     * @param {string} level - Log level: 'INFO', 'WARN', 'ERROR', 'DEBUG'
     * @param {string} message - Human-readable log message
     * @param {any} data - Optional structured data for context
     * @param {string} componentOverride - Override the default component name
     * @returns {Promise<boolean>} True if logged successfully, false otherwise
     */
    async function debugLog(level, message, data = null, componentOverride = null) {
        const logEntry = {
            component: componentOverride || config.component,
            level: level.toUpperCase(),
            message,
            data,
            timestamp: new Date().toISOString(),
            clientInfo: {
                userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Node.js',
                url: typeof window !== 'undefined' ? window.location.href : 'N/A',
                platform: typeof navigator !== 'undefined' ? navigator.platform : process?.platform || 'Unknown'
            }
        };

        // Always log to console first (immediate feedback)
        if (config.enableConsoleLogging) {
            const prefix = `[${logEntry.component}] [${level.toUpperCase()}]`;
            const consoleMethod = level.toLowerCase() === 'error' ? 'error' : 
                                level.toLowerCase() === 'warn' ? 'warn' : 'log';
            console[consoleMethod](`${prefix} ${message}`, data || '');
        }

        // Send to remote API if enabled
        if (config.enableRemoteLogging) {
            return await sendLogToAPI(logEntry);
        }

        return true;
    }

    /**
     * Send log entry to the remote API with retry logic
     * @param {object} logEntry - The log entry to send
     * @returns {Promise<boolean>} True if successful, false otherwise
     */
    async function sendLogToAPI(logEntry, attempt = 1) {
        try {
            const response = await fetchWithTimeout(`${config.apiBaseUrl}/log`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(logEntry)
            }, config.timeout);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return true;

        } catch (error) {
            // Retry logic
            if (attempt <= config.retryAttempts) {
                console.warn(`Debug log failed (attempt ${attempt}), retrying...`, error.message);
                return await sendLogToAPI(logEntry, attempt + 1);
            }

            // Log the failure to console but don't throw (graceful degradation)
            if (config.enableConsoleLogging) {
                console.warn('Failed to send log to central system:', error.message);
                console.warn('Log entry was:', logEntry);
            }

            return false;
        }
    }

    /**
     * Fetch with timeout support (for environments that don't have AbortController)
     * @param {string} url - Request URL
     * @param {object} options - Fetch options
     * @param {number} timeout - Timeout in milliseconds
     * @returns {Promise<Response>} Fetch response
     */
    function fetchWithTimeout(url, options, timeout) {
        return Promise.race([
            fetch(url, options),
            new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Request timeout')), timeout)
            )
        ]);
    }

    /**
     * Convenience methods for common log levels
     */
    const debugLogInfo = (message, data, component) => debugLog('INFO', message, data, component);
    const debugLogWarn = (message, data, component) => debugLog('WARN', message, data, component);
    const debugLogError = (message, data, component) => debugLog('ERROR', message, data, component);
    const debugLogDebug = (message, data, component) => debugLog('DEBUG', message, data, component);

    /**
     * Log an error with automatic stack trace extraction
     * @param {Error} error - JavaScript Error object
     * @param {string} context - Additional context about where the error occurred
     * @param {any} additionalData - Additional debugging data
     * @param {string} component - Component override
     */
    function debugLogException(error, context = 'Unhandled exception', additionalData = null, component = null) {
        const errorData = {
            error: error.message,
            stack: error.stack,
            name: error.name,
            context,
            additionalData
        };

        return debugLog('ERROR', context, errorData, component);
    }

    /**
     * Create a performance timer for measuring execution time
     * @param {string} operationName - Name of the operation being timed
     * @param {string} component - Component name
     * @returns {function} Function to call when operation completes
     */
    function debugTimer(operationName, component = null) {
        const startTime = performance?.now() || Date.now();
        const startData = { operation: operationName, startTime };
        
        debugLog('DEBUG', `Started: ${operationName}`, startData, component);

        return function(additionalData = null) {
            const endTime = performance?.now() || Date.now();
            const duration = endTime - startTime;
            const endData = {
                operation: operationName,
                duration: `${duration.toFixed(2)}ms`,
                startTime,
                endTime,
                additionalData
            };

            debugLog('INFO', `Completed: ${operationName}`, endData, component);
            return duration;
        };
    }

    /**
     * Log the current environment information
     * @param {string} component - Component name
     */
    function debugLogEnvironment(component = null) {
        const envData = {
            userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Node.js',
            platform: typeof navigator !== 'undefined' ? navigator.platform : process?.platform || 'Unknown',
            language: typeof navigator !== 'undefined' ? navigator.language : 'Unknown',
            url: typeof window !== 'undefined' ? window.location.href : 'N/A',
            referrer: typeof document !== 'undefined' ? document.referrer : 'N/A',
            viewport: typeof window !== 'undefined' ? 
                `${window.innerWidth}x${window.innerHeight}` : 'N/A',
            timestamp: new Date().toISOString(),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        };

        return debugLog('INFO', 'Environment information', envData, component);
    }

    // Auto-initialization logging
    if (typeof window !== 'undefined') {
        // Browser environment
        window.addEventListener('load', () => {
            debugLog('INFO', 'Debug logger initialized in browser', {
                timestamp: new Date().toISOString(),
                config: { ...config, apiBaseUrl: config.apiBaseUrl } // Don't expose sensitive config
            });
        });
    } else if (typeof global !== 'undefined') {
        // Node.js environment
        debugLog('INFO', 'Debug logger initialized in Node.js', {
            timestamp: new Date().toISOString(),
            nodeVersion: process.version
        });
    }

    // Export for different module systems
    const debugLogger = {
        debugLog,
        debugLogInfo,
        debugLogWarn,
        debugLogError,
        debugLogDebug,
        debugLogException,
        debugTimer,
        debugLogEnvironment,
        configureDebugLogger,
        config: () => ({ ...config }) // Return copy to prevent external modification
    };

    // Universal module definition (UMD)
    if (typeof module !== 'undefined' && module.exports) {
        // Node.js
        module.exports = debugLogger;
    } else if (typeof define === 'function' && define.amd) {
        // AMD
        define([], () => debugLogger);
    } else {
        // Browser globals
        global.debugLog = debugLog;
        global.debugLogInfo = debugLogInfo;
        global.debugLogWarn = debugLogWarn;
        global.debugLogError = debugLogError;
        global.debugLogDebug = debugLogDebug;
        global.debugLogException = debugLogException;
        global.debugTimer = debugTimer;
        global.debugLogEnvironment = debugLogEnvironment;
        global.configureDebugLogger = configureDebugLogger;
        global.DebugLogger = debugLogger;
    }

})(typeof window !== 'undefined' ? window : typeof global !== 'undefined' ? global : this);