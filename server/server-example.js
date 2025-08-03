const express = require('express');
const path = require('path');
const { createDebugRouter, logDebug } = require('./debug-api');

/**
 * Complete Example: Express Server with Universal Debug Logger
 * 
 * This example shows how to integrate the Universal Debug Logger
 * into an existing Express.js application.
 */

const app = express();
const PORT = process.env.PORT || 3001;

// Enable JSON parsing
app.use(express.json());

// Serve static files (including the dashboard)
app.use(express.static(path.join(__dirname, '../dashboard')));

// Integrate the Universal Debug Logger
// Option 1: Use the default router
app.use('/api/debug', require('./debug-api').router);

// Option 2: Create a custom router with specific options
// const debugRouter = createDebugRouter({
//     maxLogs: 2000,        // Keep more logs in memory
//     enableCors: true      // Enable CORS for cross-origin requests
// });
// app.use('/api/debug', debugRouter);

// Log server startup
logDebug('SERVER', 'INFO', 'Express server starting up', {
    port: PORT,
    timestamp: new Date().toISOString(),
    nodeVersion: process.version
});

// Example: Your existing API routes with integrated logging
app.get('/api/users', (req, res) => {
    logDebug('API', 'INFO', 'Users endpoint called', {
        userAgent: req.get('User-Agent'),
        ip: req.ip
    });
    
    try {
        // Your business logic here
        const users = [
            { id: 1, name: 'John Doe' },
            { id: 2, name: 'Jane Smith' }
        ];
        
        logDebug('API', 'INFO', 'Users retrieved successfully', {
            count: users.length
        });
        
        res.json(users);
    } catch (error) {
        logDebug('API', 'ERROR', 'Failed to retrieve users', {
            error: error.message,
            stack: error.stack
        });
        
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/users', (req, res) => {
    logDebug('API', 'INFO', 'Create user endpoint called', {
        body: req.body
    });
    
    try {
        const { name, email } = req.body;
        
        if (!name || !email) {
            logDebug('API', 'WARN', 'Invalid user data provided', {
                missingFields: !name ? 'name' : 'email'
            });
            
            return res.status(400).json({ 
                error: 'Name and email are required' 
            });
        }
        
        // Your business logic here
        const newUser = { id: Date.now(), name, email };
        
        logDebug('API', 'INFO', 'User created successfully', {
            userId: newUser.id,
            name: newUser.name
        });
        
        res.status(201).json(newUser);
    } catch (error) {
        logDebug('API', 'ERROR', 'Failed to create user', {
            error: error.message,
            stack: error.stack,
            body: req.body
        });
        
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    logDebug('API', 'INFO', 'Health check requested');
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Dashboard route - serves the debug dashboard
app.get('/debug', (req, res) => {
    logDebug('DASHBOARD', 'INFO', 'Debug dashboard accessed', {
        userAgent: req.get('User-Agent'),
        ip: req.ip
    });
    
    res.sendFile(path.join(__dirname, '../dashboard/debug-logs.html'));
});

// Error handling middleware with logging
app.use((error, req, res, next) => {
    logDebug('SERVER', 'ERROR', 'Unhandled error occurred', {
        error: error.message,
        stack: error.stack,
        url: req.url,
        method: req.method
    });
    
    res.status(500).json({ 
        error: 'Internal server error',
        timestamp: new Date().toISOString()
    });
});

// 404 handler with logging
app.use((req, res) => {
    logDebug('SERVER', 'WARN', '404 - Route not found', {
        url: req.url,
        method: req.method,
        userAgent: req.get('User-Agent')
    });
    
    res.status(404).json({ 
        error: 'Route not found',
        timestamp: new Date().toISOString()
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🔍 Debug Dashboard: http://localhost:${PORT}/debug`);
    console.log(`📡 Debug API: http://localhost:${PORT}/api/debug/logs`);
    
    logDebug('SERVER', 'INFO', 'Server started successfully', {
        port: PORT,
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// Graceful shutdown with logging
process.on('SIGTERM', () => {
    logDebug('SERVER', 'INFO', 'SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    logDebug('SERVER', 'INFO', 'SIGINT received, shutting down gracefully');
    process.exit(0);
});

// Handle uncaught exceptions with logging
process.on('uncaughtException', (error) => {
    logDebug('SERVER', 'ERROR', 'Uncaught exception', {
        error: error.message,
        stack: error.stack
    });
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    logDebug('SERVER', 'ERROR', 'Unhandled promise rejection', {
        reason: reason?.toString(),
        promise: promise?.toString()
    });
    process.exit(1);
});