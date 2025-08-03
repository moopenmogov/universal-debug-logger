# ⚡ Quick Start Guide

Get the Universal Debug Logger running in your project in under 5 minutes!

## 🚀 1-Minute Setup

### For Express.js Apps

1. **Copy files to your project:**
   ```bash
   cp -r server/ your-project/debug/
   cd your-project/debug/
   npm install
   ```

2. **Add to your Express app:**
   ```javascript
   const { createDebugRouter } = require('./debug/debug-api');
   app.use('/api/debug', createDebugRouter());
   ```

3. **Add client logging:**
   ```html
   <script src="debug/client/debug-logger.js"></script>
   <script>
     debugLog('INFO', 'App started!');
   </script>
   ```

4. **Open dashboard:**
   Open `debug/dashboard/debug-logs.html` in your browser

## 🎯 Quick Test

```javascript
// Test basic logging
debugLog('INFO', 'Testing the debug logger');
debugLog('ERROR', 'Simulated error', { error: 'test' });

// Test performance timing
const timer = debugTimer('Test operation');
setTimeout(() => timer({ result: 'success' }), 1000);

// Test exception logging
try {
  throw new Error('Test error');
} catch (e) {
  debugLogException(e, 'Testing exception handling');
}
```

Check your dashboard - you should see all logs appearing in real-time!

## 📂 File Structure

```
your-project/
├── debug/
│   ├── server/
│   │   ├── debug-api.js          # Add to your Express app
│   │   └── package.json
│   ├── client/
│   │   └── debug-logger.js       # Include in your frontend
│   └── dashboard/
│       └── debug-logs.html       # Open in browser
└── your-app/
    ├── server.js                 # Your main app
    └── public/
        └── index.html            # Your frontend
```

## ⚙️ Configuration

### Backend (Express.js)
```javascript
const debugRouter = createDebugRouter({
    maxLogs: 1000,        // Keep 1000 logs in memory
    enableCors: true      // Enable cross-origin requests
});
app.use('/api/debug', debugRouter);
```

### Frontend
```javascript
configureDebugLogger({
    apiBaseUrl: 'http://localhost:3001/api/debug',
    component: 'MY_APP',
    enableConsoleLogging: true,
    enableRemoteLogging: true
});
```

## 🌟 Ready-to-Use Examples

- **Vanilla JS**: `client/integration-examples/vanilla-js.html`
- **Word Add-in**: `client/integration-examples/word-addin.html`
- **React App**: `client/integration-examples/react-example.jsx`

## 📋 Next Steps

1. **Read the [Integration Guide](docs/INTEGRATION.md)** for detailed setup
2. **Check [Examples](docs/EXAMPLES.md)** for real-world usage patterns  
3. **Browse [API Reference](docs/API.md)** for complete documentation

## 🆘 Troubleshooting

**Logs not appearing?**
- Check API URL in dashboard (bottom of page)
- Verify server is running: `http://localhost:3001/api/debug/logs`
- Check browser console for errors

**Dashboard showing errors?**
- Make sure CORS is enabled on your server
- Verify the API endpoints are accessible
- Check that both servers (app + debug) are running

**Need help?** 
- Check the console - debug logger always falls back to console logging
- Open browser dev tools and look for error messages
- Verify file paths are correct for your project structure

---

🎉 **You're ready to debug like a pro!** The Universal Debug Logger will give you unprecedented visibility into your application's behavior.