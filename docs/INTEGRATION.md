# 🚀 Integration Guide

This guide walks you through integrating the Universal Debug Logger into your project step by step.

## 📋 Prerequisites

- Node.js 14+ (for server components)
- Express.js application (for API endpoints)
- Modern web browser (for dashboard)

## 🏗️ Quick Setup (5 minutes)

### Step 1: Server Setup

1. **Install dependencies:**
```bash
npm install express cors
```

2. **Add debug API to your Express app:**
```javascript
const express = require('express');
const { createDebugRouter } = require('./path/to/debug-api');

const app = express();

// Add debug logging endpoints
app.use('/api/debug', createDebugRouter({
    maxLogs: 1000,      // Keep 1000 logs in memory
    enableCors: true    // Enable CORS for cross-origin requests
}));

app.listen(3001, () => {
    console.log('Server running with debug logging at http://localhost:3001');
});
```

### Step 2: Client Setup

1. **Include the debug logger in your HTML:**
```html
<script src="path/to/debug-logger.js"></script>
```

2. **Configure for your application:**
```javascript
// Configure once at app startup
configureDebugLogger({
    apiBaseUrl: 'http://localhost:3001/api/debug',
    component: 'MY_APP',
    enableConsoleLogging: true,
    enableRemoteLogging: true
});
```

3. **Start logging:**
```javascript
debugLog('INFO', 'Application started', { version: '1.0.0' });
```

### Step 3: Dashboard Access

Open `dashboard/debug-logs.html` in your browser to view logs in real-time.

---

## 🎯 Platform-Specific Integration

### Express.js Server

**Method 1: Use the pre-built router**
```javascript
const debugApi = require('./debug-api');
app.use('/api/debug', debugApi.router);
```

**Method 2: Custom configuration**
```javascript
const { createDebugRouter, logDebug } = require('./debug-api');

const debugRouter = createDebugRouter({
    maxLogs: 2000,
    enableCors: true
});

app.use('/api/debug', debugRouter);

// Use server-side logging
logDebug('SERVER', 'INFO', 'Application started', { port: 3001 });
```

### React Applications

```jsx
import React, { useEffect } from 'react';

// Import or include debug-logger.js

function App() {
    useEffect(() => {
        // Configure debug logger
        configureDebugLogger({
            component: 'REACT_APP',
            apiBaseUrl: process.env.REACT_APP_DEBUG_API || 'http://localhost:3001/api/debug'
        });
        
        debugLog('INFO', 'React application mounted');
        
        return () => {
            debugLog('INFO', 'React application unmounting');
        };
    }, []);

    const handleUserAction = () => {
        debugLog('INFO', 'User clicked button', { 
            component: 'Header',
            action: 'navigation'
        });
    };

    return (
        <div>
            <button onClick={handleUserAction}>Click me</button>
        </div>
    );
}
```

### Vue.js Applications

```javascript
// main.js
import { createApp } from 'vue';
import App from './App.vue';

// Configure debug logging
configureDebugLogger({
    component: 'VUE_APP',
    apiBaseUrl: 'http://localhost:3001/api/debug'
});

const app = createApp(App);

// Global error handler with logging
app.config.errorHandler = (error, instance, info) => {
    debugLogException(error, 'Vue.js error', {
        componentInfo: info,
        instance: instance?.$options?.name
    });
};

debugLog('INFO', 'Vue.js application created');

app.mount('#app');
```

### Word Add-ins (Office.js)

```html
<!DOCTYPE html>
<html>
<head>
    <script src="https://appsforoffice.microsoft.com/lib/1/hosted/office.js"></script>
    <script src="debug-logger.js"></script>
</head>
<body>
    <script>
        // Configure for Word add-in
        configureDebugLogger({
            component: 'WORD_ADDIN',
            apiBaseUrl: 'http://localhost:3001/api/debug'
        });

        Office.onReady((info) => {
            if (info.host === Office.HostType.Word) {
                debugLog('INFO', 'Word add-in initialized', {
                    host: info.host,
                    platform: info.platform
                });
            }
        });

        async function insertText() {
            try {
                await Word.run(async (context) => {
                    const selection = context.document.getSelection();
                    selection.insertText('Hello World!', Word.InsertLocation.end);
                    await context.sync();
                    
                    debugLog('INFO', 'Text inserted successfully');
                });
            } catch (error) {
                debugLogException(error, 'Failed to insert text');
            }
        }
    </script>
</body>
</html>
```

### Node.js Applications

```javascript
const { debugLog } = require('./debug-logger');

// For Node.js, you might want to configure differently
configureDebugLogger({
    component: 'NODE_APP',
    apiBaseUrl: 'http://localhost:3001/api/debug',
    enableConsoleLogging: true,
    enableRemoteLogging: false  // Maybe disable remote logging for server-side
});

// Use throughout your application
async function processData(data) {
    const timer = debugTimer('Data processing');
    
    try {
        debugLog('INFO', 'Starting data processing', { recordCount: data.length });
        
        // Your processing logic
        const result = await heavyProcessing(data);
        
        timer({ 
            recordsProcessed: data.length,
            outputSize: result.length 
        });
        
        return result;
    } catch (error) {
        timer({ failed: true });
        debugLogException(error, 'Data processing failed', { 
            inputSize: data.length 
        });
        throw error;
    }
}
```

---

## ⚙️ Configuration Options

### Client Configuration

```javascript
configureDebugLogger({
    // API endpoint for sending logs
    apiBaseUrl: 'http://localhost:3001/api/debug',
    
    // Default component name for all logs
    component: 'MY_APP',
    
    // Enable/disable console fallback logging
    enableConsoleLogging: true,
    
    // Enable/disable remote API logging
    enableRemoteLogging: true,
    
    // Request timeout in milliseconds
    timeout: 5000,
    
    // Number of retry attempts for failed requests
    retryAttempts: 1
});
```

### Server Configuration

```javascript
const debugRouter = createDebugRouter({
    // Maximum logs to keep in memory
    maxLogs: 1000,
    
    // Enable CORS for cross-origin requests
    enableCors: true
});
```

---

## 🛡️ Error Handling & Fallbacks

The debug logger is designed to never break your application:

### Graceful Degradation
- If remote logging fails, logs still appear in console
- Network timeouts are handled gracefully
- Invalid log data is sanitized
- Retry logic for temporary failures

### Error Scenarios
```javascript
// Network is down - logs to console only
debugLog('INFO', 'This will log to console if network fails');

// Invalid configuration - uses defaults
configureDebugLogger({
    apiBaseUrl: 'invalid-url'  // Falls back to console logging
});

// Server not responding - retries then gives up gracefully
debugLog('ERROR', 'Critical error', { data: 'important' });
// Still logs to console even if server is unreachable
```

---

## 🔍 Testing Your Integration

### 1. Test Basic Logging
```javascript
// Test each log level
debugLog('INFO', 'Test info message');
debugLog('WARN', 'Test warning message');
debugLog('ERROR', 'Test error message');
debugLog('DEBUG', 'Test debug message');
```

### 2. Test with Data
```javascript
debugLog('INFO', 'Test with structured data', {
    user: { id: 123, name: 'Test User' },
    action: 'login',
    timestamp: new Date().toISOString()
});
```

### 3. Test Error Handling
```javascript
try {
    throw new Error('Test error');
} catch (error) {
    debugLogException(error, 'Testing exception logging');
}
```

### 4. Test Performance Timing
```javascript
const timer = debugTimer('Test operation');
setTimeout(() => {
    timer({ result: 'completed' });
}, 1000);
```

### 5. Verify Dashboard
1. Open `debug-logs.html` in your browser
2. Execute the test code above
3. Verify logs appear in real-time
4. Test filtering by component and level

---

## 🚀 Production Deployment

### Environment-Specific Configuration

```javascript
// Development
configureDebugLogger({
    apiBaseUrl: 'http://localhost:3001/api/debug',
    enableConsoleLogging: true,
    enableRemoteLogging: true
});

// Production
configureDebugLogger({
    apiBaseUrl: 'https://your-api.com/api/debug',
    enableConsoleLogging: false,  // Disable console logs in production
    enableRemoteLogging: true,
    timeout: 3000  // Shorter timeout for production
});
```

### Security Considerations

1. **API Access**: Secure your debug API endpoints
2. **Data Sensitivity**: Be careful logging sensitive data
3. **Rate Limiting**: Consider rate limiting the debug endpoints
4. **Access Control**: Restrict dashboard access in production

### Performance Considerations

1. **Log Volume**: Monitor log volume in production
2. **Memory Usage**: Adjust `maxLogs` based on your server memory
3. **Network Impact**: Consider disabling remote logging for high-traffic apps
4. **Cleanup**: Implement log rotation for long-running applications

---

## 🆘 Troubleshooting

### Logs Not Appearing in Dashboard

1. **Check API endpoint**: Verify the API URL is correct
2. **Check CORS**: Ensure CORS is enabled on your server
3. **Check network**: Look for network errors in browser console
4. **Check server**: Verify debug API endpoints are running

### Console Errors

```javascript
// Check if debug logger is loaded
if (typeof debugLog === 'function') {
    debugLog('INFO', 'Debug logger is working');
} else {
    console.error('Debug logger not loaded');
}

// Check configuration
console.log('Debug config:', DebugLogger.config());
```

### Server Issues

```javascript
// Test debug API directly
fetch('http://localhost:3001/api/debug/logs')
    .then(response => response.json())
    .then(data => console.log('API response:', data))
    .catch(error => console.error('API error:', error));
```

### Dashboard Not Loading

1. **File path**: Verify `debug-logs.html` path is correct
2. **API URL**: Check if API URL in dashboard matches your server
3. **Browser compatibility**: Ensure modern browser support
4. **JavaScript errors**: Check browser console for errors

---

Need help? Check the [Examples](EXAMPLES.md) or [API Reference](API.md) for more detailed information.