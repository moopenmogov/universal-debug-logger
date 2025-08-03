# 🔍 Universal Debug Logger

A comprehensive, real-time debugging system that centralizes logs from multiple application components into a single dashboard. Perfect for debugging complex applications with frontend, backend, and API interactions.

## ✨ Features

- **🎯 Centralized Logging** - All components send logs to one place
- **⚡ Real-time Dashboard** - Watch logs appear live as they happen
- **🔍 Advanced Filtering** - Filter by component, log level, and limit results
- **📋 LLM-Ready Export** - One-click export formatted for AI debugging assistance
- **🛡️ Fallback Resilience** - Continues working even if central logging fails
- **🎨 Color-coded Interface** - Easy visual distinction between log types
- **📊 Rich Context** - Structured data with timestamps, stack traces, and metadata

## 📁 Repository Structure

```
universal-debug-logger/
├── dashboard/
│   └── debug-logs.html          # Web-based log viewer dashboard
├── server/
│   ├── debug-api.js             # Express.js logging endpoints
│   ├── package.json             # Server dependencies
│   └── server-example.js        # Complete server integration example
├── client/
│   ├── debug-logger.js          # Universal client logging function
│   └── integration-examples/    # Usage examples for different frameworks
│       ├── vanilla-js.html
│       ├── react-example.jsx
│       └── word-addin.html
├── docs/
│   ├── INTEGRATION.md           # Step-by-step integration guide
│   ├── API.md                   # API reference documentation
│   └── EXAMPLES.md              # Real-world usage examples
└── README.md                    # This file
```

## 🚀 Quick Start

### 1. Server Setup (Node.js/Express)

```javascript
// Add to your existing Express app
const debugApi = require('./debug-api');
app.use('/api', debugApi);
```

### 2. Client Setup (Any Frontend)

```html
<script src="debug-logger.js"></script>
<script>
  // Start logging immediately
  debugLog('INFO', 'Application started', { version: '1.0.0' });
</script>
```

### 3. Dashboard Access

Open `dashboard/debug-logs.html` in your browser to view real-time logs.

## 🎯 Use Cases

- **🔧 Multi-component Applications** - Word add-ins, web viewers, API servers
- **🌐 Full-stack Development** - Frontend, backend, and API debugging in one view
- **👥 Team Collaboration** - Share debugging sessions via log export
- **🤖 AI-Assisted Debugging** - Export logs in LLM-optimized format
- **📱 Cross-platform Testing** - Monitor logs from desktop apps, web apps, mobile

## 💻 Live Demo

Check out a live example from a Word add-in + web viewer project:

```
[INFO] [WORD] Word SuperDoc Sync add-in ready
{
  "host": "Word",
  "platform": "PC", 
  "timestamp": "2025-08-03T05:24:24.964Z"
}

[INFO] [WEB] SuperDoc web viewer initializing
{
  "SuperDoc": "undefined",
  "SuperDocLibrary": "object"
}

[ERROR] [WEB] Save document failed
{
  "error": "SuperDoc export failed",
  "stack": "Error: Export method not found\n    at saveDocument()"
}
```

## 🎨 Dashboard Features

### Real-time Log Display
- **Auto-refresh** every 3 seconds
- **Color-coded** log levels (INFO=blue, WARN=orange, ERROR=red)
- **Component badges** for easy identification
- **Structured data** display with JSON formatting

### Advanced Filtering
- **Component Filter**: Show only logs from specific components (API, WORD, WEB, etc.)
- **Log Level Filter**: Filter by INFO, WARN, ERROR, DEBUG
- **Limit Control**: Control number of logs displayed (performance optimization)

### Export & Sharing
- **Copy All Logs** button formats entire log history for LLM input
- **Clean formatting** optimized for AI debugging assistance
- **Preserves structure** while remaining human-readable

## 🔧 Technical Details

### Log Format
```javascript
{
  component: 'YOUR_COMPONENT',    // e.g., 'API', 'FRONTEND', 'MOBILE'
  level: 'INFO',                  // INFO, WARN, ERROR, DEBUG
  message: 'Human readable message',
  data: {                         // Optional structured data
    // Any relevant debugging context
  },
  timestamp: '2025-08-03T05:24:24.964Z',
  id: 1754195606529.5317         // Unique log ID
}
```

### API Endpoints
- **POST /api/log** - Submit new log entry
- **GET /api/logs** - Retrieve stored logs (with filtering)
- **GET /api/logs?component=API&level=ERROR&limit=50** - Advanced filtering

### Storage
- **In-memory storage** (configurable limit, default 1000 logs)
- **Configurable retention** - automatically removes oldest logs
- **No external dependencies** - works out of the box

## 📖 Documentation

- **[Integration Guide](docs/INTEGRATION.md)** - Step-by-step setup for different platforms
- **[API Reference](docs/API.md)** - Complete API documentation
- **[Examples](docs/EXAMPLES.md)** - Real-world implementation examples

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- Built for debugging complex Word add-in + web viewer applications
- Optimized for LLM-assisted debugging workflows
- Inspired by the need for centralized logging in multi-component systems

---

**🚀 Start debugging smarter, not harder!**