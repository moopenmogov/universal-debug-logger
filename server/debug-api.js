const express = require('express');
const cors = require('cors');

/**
 * Universal Debug Logger API
 * 
 * Provides endpoints for centralized logging with real-time dashboard support.
 * Can be integrated into any Express.js application.
 */

// In-memory debug log storage
const debugLogs = [];
const MAX_LOGS = 1000; // Keep last 1000 logs

/**
 * Helper function to add debug log entry
 * @param {string} component - Component name (e.g., 'API', 'FRONTEND', 'MOBILE')
 * @param {string} level - Log level ('INFO', 'WARN', 'ERROR', 'DEBUG')
 * @param {string} message - Human-readable log message
 * @param {any} data - Optional structured data for context
 * @returns {object} The created log entry
 */
function addDebugLog(component, level, message, data = null) {
    const logEntry = {
        timestamp: new Date().toISOString(),
        component: component.toUpperCase(),
        level: level.toUpperCase(),
        message,
        data,
        id: Date.now() + Math.random() // Simple unique ID
    };

    debugLogs.push(logEntry);

    // Keep only the most recent logs
    if (debugLogs.length > MAX_LOGS) {
        debugLogs.shift();
    }

    // Also log to console with formatting
    const prefix = `[${logEntry.timestamp}] [${logEntry.component}] [${logEntry.level}]`;
    console.log(`${prefix} ${message}`, data ? data : '');

    return logEntry;
}

/**
 * Create Express router with debug logging endpoints
 * @param {object} options - Configuration options
 * @param {number} options.maxLogs - Maximum number of logs to keep in memory (default: 1000)
 * @param {boolean} options.enableCors - Enable CORS middleware (default: true)
 * @returns {express.Router} Express router with debug endpoints
 */
function createDebugRouter(options = {}) {
    const router = express.Router();
    const { maxLogs = 1000, enableCors = true } = options;

    // Update global MAX_LOGS if specified
    if (maxLogs !== 1000) {
        MAX_LOGS = maxLogs;
    }

    // Enable CORS if requested
    if (enableCors) {
        router.use(cors());
    }

    // Enable JSON parsing for log submissions
    router.use(express.json({ limit: '10mb' }));

    /**
     * POST /log - Submit a new debug log entry
     * 
     * Body format:
     * {
     *   "component": "API",
     *   "level": "INFO", 
     *   "message": "User logged in successfully",
     *   "data": { "userId": 123, "timestamp": "..." }
     * }
     */
    router.post('/log', (req, res) => {
        try {
            const { component, level, message, data } = req.body;

            if (!component || !level || !message) {
                return res.status(400).json({ 
                    error: 'Missing required fields: component, level, message' 
                });
            }

            const logEntry = addDebugLog(component, level, message, data);
            res.json({ success: true, logId: logEntry.id });

        } catch (error) {
            console.error('Error handling log request:', error);
            res.status(500).json({ error: 'Failed to process log' });
        }
    });

    /**
     * GET /logs - Retrieve stored debug logs with optional filtering
     * 
     * Query parameters:
     * - component: Filter by component name (e.g., ?component=API)
     * - level: Filter by log level (e.g., ?level=ERROR)
     * - limit: Limit number of results (e.g., ?limit=50)
     * 
     * Returns:
     * {
     *   "logs": [...],
     *   "total": 123,
     *   "timestamp": "2025-08-03T05:24:24.964Z"
     * }
     */
    router.get('/logs', (req, res) => {
        const { component, level, limit } = req.query;

        let filteredLogs = [...debugLogs];

        // Filter by component if specified
        if (component) {
            filteredLogs = filteredLogs.filter(log =>
                log.component.toLowerCase() === component.toLowerCase()
            );
        }

        // Filter by level if specified
        if (level) {
            filteredLogs = filteredLogs.filter(log =>
                log.level.toLowerCase() === level.toLowerCase()
            );
        }

        // Limit results if specified
        if (limit) {
            const limitNum = parseInt(limit);
            if (!isNaN(limitNum)) {
                filteredLogs = filteredLogs.slice(-limitNum);
            }
        }

        res.json({
            logs: filteredLogs,
            total: filteredLogs.length,
            timestamp: new Date().toISOString()
        });
    });

    /**
     * GET /logs/clear - Clear all stored logs (useful for testing)
     */
    router.delete('/logs/clear', (req, res) => {
        const clearedCount = debugLogs.length;
        debugLogs.length = 0; // Clear the array
        
        addDebugLog('SYSTEM', 'INFO', 'Debug logs cleared', { 
            clearedCount,
            timestamp: new Date().toISOString()
        });

        res.json({ 
            success: true, 
            message: `Cleared ${clearedCount} logs`,
            timestamp: new Date().toISOString()
        });
    });

    /**
     * GET /logs/stats - Get logging statistics
     */
    router.get('/logs/stats', (req, res) => {
        const componentCounts = {};
        const levelCounts = {};

        debugLogs.forEach(log => {
            componentCounts[log.component] = (componentCounts[log.component] || 0) + 1;
            levelCounts[log.level] = (levelCounts[log.level] || 0) + 1;
        });

        res.json({
            totalLogs: debugLogs.length,
            maxLogs: MAX_LOGS,
            componentBreakdown: componentCounts,
            levelBreakdown: levelCounts,
            oldestLog: debugLogs.length > 0 ? debugLogs[0].timestamp : null,
            newestLog: debugLogs.length > 0 ? debugLogs[debugLogs.length - 1].timestamp : null,
            timestamp: new Date().toISOString()
        });
    });

    return router;
}

/**
 * Get current debug logs (for programmatic access)
 * @returns {array} Array of current debug log entries
 */
function getDebugLogs() {
    return [...debugLogs]; // Return copy to prevent external modification
}

/**
 * Manually add a debug log (for server-side logging)
 * @param {string} component - Component name
 * @param {string} level - Log level
 * @param {string} message - Log message
 * @param {any} data - Optional data
 * @returns {object} The created log entry
 */
function logDebug(component, level, message, data = null) {
    return addDebugLog(component, level, message, data);
}

// Export for use in other applications
module.exports = {
    createDebugRouter,
    getDebugLogs,
    logDebug,
    
    // Convenience exports for quick integration
    router: createDebugRouter(), // Default router with standard settings
    addLog: logDebug             // Alias for server-side logging
};

// Log initialization
addDebugLog('SYSTEM', 'INFO', 'Universal Debug Logger initialized', {
    maxLogs: MAX_LOGS,
    timestamp: new Date().toISOString()
});