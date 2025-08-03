# 📚 API Reference

Complete API documentation for the Universal Debug Logger.

## 🖥️ Server API

### Endpoints

#### `POST /api/debug/log`

Submit a new debug log entry to the centralized logging system.

**Request Body:**
```json
{
  "component": "string",    // Required: Component name (e.g., "API", "FRONTEND")
  "level": "string",        // Required: Log level ("INFO", "WARN", "ERROR", "DEBUG")
  "message": "string",      // Required: Human-readable log message
  "data": "any"            // Optional: Structured data for context
}
```

**Response:**
```json
{
  "success": true,
  "logId": 1234567890.123
}
```

**Error Response:**
```json
{
  "error": "Missing required fields: component, level, message"
}
```

**Example:**
```javascript
fetch('/api/debug/log', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        component: 'FRONTEND',
        level: 'INFO',
        message: 'User logged in successfully',
        data: { userId: 123, timestamp: '2025-08-03T10:30:00Z' }
    })
});
```

---

#### `GET /api/debug/logs`

Retrieve stored debug logs with optional filtering.

**Query Parameters:**
- `component` (string): Filter by component name
- `level` (string): Filter by log level
- `limit` (number): Limit number of results

**Response:**
```json
{
  "logs": [
    {
      "timestamp": "2025-08-03T10:30:00.123Z",
      "component": "FRONTEND", 
      "level": "INFO",
      "message": "User logged in successfully",
      "data": { "userId": 123 },
      "id": 1234567890.123
    }
  ],
  "total": 1,
  "timestamp": "2025-08-03T10:30:01.456Z"
}
```

**Examples:**
```javascript
// Get all logs
fetch('/api/debug/logs')

// Get only ERROR logs
fetch('/api/debug/logs?level=ERROR')

// Get logs from API component only
fetch('/api/debug/logs?component=API')

// Get last 50 logs
fetch('/api/debug/logs?limit=50')

// Combined filtering
fetch('/api/debug/logs?component=FRONTEND&level=ERROR&limit=20')
```

---

#### `DELETE /api/debug/logs/clear`

Clear all stored logs from memory.

**Response:**
```json
{
  "success": true,
  "message": "Cleared 156 logs",
  "timestamp": "2025-08-03T10:30:01.456Z"
}
```

---

#### `GET /api/debug/logs/stats`

Get logging statistics and metrics.

**Response:**
```json
{
  "totalLogs": 156,
  "maxLogs": 1000,
  "componentBreakdown": {
    "API": 45,
    "FRONTEND": 67,
    "BACKEND": 44
  },
  "levelBreakdown": {
    "INFO": 120,
    "WARN": 25,
    "ERROR": 11
  },
  "oldestLog": "2025-08-03T09:15:22.123Z",
  "newestLog": "2025-08-03T10:29:58.789Z",
  "timestamp": "2025-08-03T10:30:01.456Z"
}
```

---

## 🌐 Client API

### Core Functions

#### `debugLog(level, message, data?, componentOverride?)`

Main logging function that sends structured log entries to the centralized system.

**Parameters:**
- `level` (string): Log level - "INFO", "WARN", "ERROR", or "DEBUG"
- `message` (string): Human-readable log message
- `data` (any, optional): Structured data for context
- `componentOverride` (string, optional): Override default component name

**Returns:** `Promise<boolean>` - True if logged successfully

**Examples:**
```javascript
// Basic logging
debugLog('INFO', 'User clicked login button');

// With structured data
debugLog('ERROR', 'Database connection failed', {
    host: 'db.example.com',
    port: 5432,
    timeout: 5000
});

// Component override
debugLog('DEBUG', 'Cache hit', { key: 'user:123' }, 'CACHE');
```

---

#### `configureDebugLogger(options)`

Configure the debug logger settings.

**Parameters:**
```javascript
{
  apiBaseUrl: 'string',           // Base URL for debug API
  component: 'string',            // Default component name
  enableConsoleLogging: boolean,  // Enable console fallback
  enableRemoteLogging: boolean,   // Enable remote API logging
  timeout: number,                // Request timeout (ms)
  retryAttempts: number          // Retry attempts for failed requests
}
```

**Example:**
```javascript
configureDebugLogger({
    apiBaseUrl: 'https://api.myapp.com/debug',
    component: 'MY_APP',
    enableConsoleLogging: true,
    enableRemoteLogging: true,
    timeout: 5000,
    retryAttempts: 2
});
```

---

### Convenience Functions

#### `debugLogInfo(message, data?, component?)`
#### `debugLogWarn(message, data?, component?)`
#### `debugLogError(message, data?, component?)`
#### `debugLogDebug(message, data?, component?)`

Convenience functions for specific log levels.

**Examples:**
```javascript
debugLogInfo('Application started', { version: '1.0.0' });
debugLogWarn('API rate limit approaching', { remaining: 5 });
debugLogError('Payment processing failed', { orderId: 'abc123' });
debugLogDebug('Cache statistics', { hits: 45, misses: 12 });
```

---

#### `debugLogException(error, context?, additionalData?, component?)`

Log JavaScript errors with automatic stack trace extraction.

**Parameters:**
- `error` (Error): JavaScript Error object
- `context` (string, optional): Additional context about where error occurred
- `additionalData` (any, optional): Additional debugging data
- `component` (string, optional): Component override

**Example:**
```javascript
try {
    await processPayment(order);
} catch (error) {
    debugLogException(error, 'Payment processing failed', {
        orderId: order.id,
        amount: order.total,
        paymentMethod: order.paymentMethod
    }, 'PAYMENT');
}
```

---

#### `debugTimer(operationName, component?)`

Create a performance timer for measuring operation duration.

**Parameters:**
- `operationName` (string): Name of the operation being timed
- `component` (string, optional): Component override

**Returns:** Function to call when operation completes

**Example:**
```javascript
const timer = debugTimer('Database query');

// ... perform operation ...

const duration = timer({
    query: 'SELECT * FROM users',
    rowCount: 156
});

console.log(`Operation took ${duration}ms`);
```

---

#### `debugLogEnvironment(component?)`

Log comprehensive environment information.

**Example:**
```javascript
debugLogEnvironment('FRONTEND');
// Logs: browser info, platform, URL, viewport size, etc.
```

---

## 🏗️ Server Integration API

### `createDebugRouter(options?)`

Create an Express.js router with debug logging endpoints.

**Parameters:**
```javascript
{
  maxLogs: number,       // Maximum logs to keep in memory (default: 1000)
  enableCors: boolean    // Enable CORS middleware (default: true)
}
```

**Returns:** `express.Router`

**Example:**
```javascript
const express = require('express');
const { createDebugRouter } = require('./debug-api');

const app = express();

app.use('/api/debug', createDebugRouter({
    maxLogs: 2000,
    enableCors: true
}));
```

---

### `logDebug(component, level, message, data?)`

Server-side logging function for adding logs directly on the server.

**Example:**
```javascript
const { logDebug } = require('./debug-api');

logDebug('SERVER', 'INFO', 'Application started', {
    port: 3001,
    environment: 'production'
});
```

---

### `getDebugLogs()`

Get current debug logs programmatically (returns copy to prevent modification).

**Returns:** `Array<LogEntry>`

**Example:**
```javascript
const { getDebugLogs } = require('./debug-api');

const currentLogs = getDebugLogs();
console.log(`Currently have ${currentLogs.length} logs`);
```

---

## 📊 Data Structures

### Log Entry

```typescript
interface LogEntry {
  timestamp: string;        // ISO 8601 timestamp
  component: string;        // Component name (uppercase)
  level: string;           // Log level (uppercase)
  message: string;         // Human-readable message
  data?: any;             // Optional structured data
  id: number;             // Unique identifier
}
```

### Client Info (automatically added by client)

```typescript
interface ClientInfo {
  userAgent: string;       // Browser user agent
  url: string;            // Current page URL
  platform: string;       // Operating system platform
}
```

---

## 🔧 Error Codes

### Client Errors

- **`TIMEOUT`**: Request timed out
- **`NETWORK_ERROR`**: Network connection failed
- **`INVALID_CONFIG`**: Invalid configuration provided
- **`API_ERROR`**: Server returned error response

### Server Errors

- **`MISSING_FIELDS`**: Required fields missing in request
- **`INVALID_LEVEL`**: Invalid log level provided
- **`STORAGE_FULL`**: Log storage exceeded maximum capacity
- **`INTERNAL_ERROR`**: Unexpected server error

---

## 🎯 Usage Patterns

### Error Handling Pattern

```javascript
async function riskyOperation() {
    try {
        debugLog('INFO', 'Starting risky operation');
        
        const result = await performOperation();
        
        debugLog('INFO', 'Operation completed successfully', {
            result: result.summary
        });
        
        return result;
    } catch (error) {
        debugLogException(error, 'Risky operation failed', {
            operation: 'riskyOperation',
            retryable: true
        });
        throw error;
    }
}
```

### Performance Monitoring Pattern

```javascript
async function monitoredFunction(data) {
    const timer = debugTimer('Data processing');
    
    try {
        debugLog('INFO', 'Processing started', { 
            inputSize: data.length 
        });
        
        const result = await heavyProcessing(data);
        
        timer({
            inputSize: data.length,
            outputSize: result.length,
            success: true
        });
        
        return result;
    } catch (error) {
        timer({ failed: true, error: error.message });
        throw error;
    }
}
```

### User Action Tracking Pattern

```javascript
function trackUserAction(action, element, additionalData = {}) {
    debugLog('INFO', `User ${action}`, {
        action,
        element: element.tagName,
        elementId: element.id,
        elementClass: element.className,
        timestamp: new Date().toISOString(),
        ...additionalData
    }, 'USER_INTERACTION');
}

// Usage
document.getElementById('login-btn').addEventListener('click', (e) => {
    trackUserAction('clicked', e.target, { 
        page: 'login',
        userId: getCurrentUserId()
    });
});
```

---

## 🌍 Environment Variables

### Server Configuration

- `DEBUG_MAX_LOGS`: Maximum logs to keep in memory
- `DEBUG_ENABLE_CORS`: Enable CORS for debug endpoints
- `NODE_ENV`: Environment (affects default settings)

### Client Configuration

- `DEBUG_API_URL`: Override default API URL
- `DEBUG_COMPONENT`: Override default component name
- `DEBUG_CONSOLE_LOGGING`: Enable/disable console logging
- `DEBUG_REMOTE_LOGGING`: Enable/disable remote logging

**Example usage:**
```javascript
configureDebugLogger({
    apiBaseUrl: process.env.DEBUG_API_URL || 'http://localhost:3001/api/debug',
    component: process.env.DEBUG_COMPONENT || 'APP',
    enableConsoleLogging: process.env.DEBUG_CONSOLE_LOGGING !== 'false',
    enableRemoteLogging: process.env.DEBUG_REMOTE_LOGGING !== 'false'
});
```