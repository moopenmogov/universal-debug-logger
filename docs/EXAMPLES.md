# 🌟 Real-World Examples

Practical examples of using the Universal Debug Logger in various scenarios and applications.

## 📱 Complete Application Examples

### 1. E-commerce Website

```javascript
// Configure for different components
configureDebugLogger({
    apiBaseUrl: 'https://api.mystore.com/debug',
    component: 'ECOMMERCE'
});

// Product page interactions
function viewProduct(productId) {
    debugLog('INFO', 'Product page viewed', {
        productId,
        userId: getCurrentUserId(),
        source: getTrafficSource(),
        timestamp: new Date().toISOString()
    }, 'PRODUCT');
}

// Shopping cart operations
function addToCart(product, quantity) {
    const timer = debugTimer('Add to cart operation', 'CART');
    
    try {
        const result = cartService.addItem(product, quantity);
        
        timer({
            productId: product.id,
            quantity,
            cartTotal: result.total,
            itemCount: result.itemCount
        });
        
        debugLog('INFO', 'Item added to cart successfully', {
            productName: product.name,
            price: product.price,
            quantity,
            newCartTotal: result.total
        }, 'CART');
        
        return result;
    } catch (error) {
        timer({ failed: true });
        debugLogException(error, 'Failed to add item to cart', {
            productId: product.id,
            quantity,
            cartSize: cartService.getItemCount()
        }, 'CART');
        throw error;
    }
}

// Payment processing
async function processPayment(paymentData) {
    const transactionId = generateTransactionId();
    
    debugLog('INFO', 'Payment processing started', {
        transactionId,
        amount: paymentData.amount,
        paymentMethod: paymentData.method,
        currency: paymentData.currency
    }, 'PAYMENT');
    
    try {
        const result = await paymentGateway.charge(paymentData);
        
        debugLog('INFO', 'Payment processed successfully', {
            transactionId,
            gatewayResponse: result.id,
            processingTime: result.processingTime,
            fee: result.fee
        }, 'PAYMENT');
        
        return result;
    } catch (error) {
        debugLogException(error, 'Payment processing failed', {
            transactionId,
            amount: paymentData.amount,
            errorCode: error.code,
            gatewayMessage: error.message
        }, 'PAYMENT');
        
        // Log for fraud detection
        if (error.code === 'DECLINED') {
            debugLog('WARN', 'Payment declined - possible fraud', {
                transactionId,
                userAgent: navigator.userAgent,
                ipAddress: getUserIP(),
                attemptCount: getPaymentAttempts()
            }, 'FRAUD');
        }
        
        throw error;
    }
}
```

---

### 2. Social Media Dashboard

```javascript
// Real-time feed updates
class FeedManager {
    constructor() {
        configureDebugLogger({
            component: 'SOCIAL_FEED',
            apiBaseUrl: '/api/debug'
        });
        
        this.lastUpdate = null;
        this.postsLoaded = 0;
        
        debugLogEnvironment('SOCIAL_FEED');
    }
    
    async loadFeed(userId, page = 1) {
        const timer = debugTimer('Feed loading');
        
        debugLog('INFO', 'Loading user feed', {
            userId,
            page,
            timestamp: new Date().toISOString()
        });
        
        try {
            const response = await fetch(`/api/feed/${userId}?page=${page}`);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const feedData = await response.json();
            this.postsLoaded += feedData.posts.length;
            this.lastUpdate = new Date().toISOString();
            
            timer({
                postsLoaded: feedData.posts.length,
                totalPosts: this.postsLoaded,
                hasMore: feedData.hasMore,
                cacheHit: feedData.fromCache
            });
            
            debugLog('INFO', 'Feed loaded successfully', {
                userId,
                page,
                postsCount: feedData.posts.length,
                loadTime: timer.duration,
                fromCache: feedData.fromCache
            });
            
            return feedData;
        } catch (error) {
            timer({ failed: true });
            debugLogException(error, 'Feed loading failed', {
                userId,
                page,
                networkStatus: navigator.onLine ? 'online' : 'offline'
            });
            throw error;
        }
    }
    
    async createPost(postData) {
        const postId = generatePostId();
        
        debugLog('INFO', 'Creating new post', {
            postId,
            contentLength: postData.content.length,
            hasMedia: !!postData.media,
            visibility: postData.visibility
        });
        
        try {
            // Validate content
            if (postData.content.length > 280) {
                debugLog('WARN', 'Post content exceeds character limit', {
                    postId,
                    contentLength: postData.content.length,
                    limit: 280
                });
                throw new Error('Post too long');
            }
            
            const result = await postService.create(postData);
            
            debugLog('INFO', 'Post created successfully', {
                postId: result.id,
                visibility: result.visibility,
                engagementScore: result.initialScore
            });
            
            return result;
        } catch (error) {
            debugLogException(error, 'Post creation failed', {
                postId,
                contentPreview: postData.content.substring(0, 50),
                hasMedia: !!postData.media
            });
            throw error;
        }
    }
}

// Usage tracking for analytics
function trackEngagement(action, postId, details = {}) {
    debugLog('INFO', `User ${action}`, {
        action,
        postId,
        userId: getCurrentUserId(),
        timestamp: new Date().toISOString(),
        sessionDuration: getSessionDuration(),
        scrollPosition: window.scrollY,
        ...details
    }, 'ENGAGEMENT');
}

// Auto-track common interactions
document.addEventListener('click', (e) => {
    if (e.target.matches('.like-btn')) {
        trackEngagement('liked_post', e.target.dataset.postId);
    } else if (e.target.matches('.share-btn')) {
        trackEngagement('shared_post', e.target.dataset.postId, {
            shareMethod: e.target.dataset.method
        });
    }
});
```

---

### 3. Project Management Tool

```javascript
// Task management with comprehensive logging
class TaskManager {
    constructor() {
        configureDebugLogger({
            component: 'TASK_MANAGER',
            apiBaseUrl: 'https://api.projecttool.com/debug'
        });
        
        this.initializeEventListeners();
    }
    
    async createTask(taskData) {
        const taskId = generateTaskId();
        const timer = debugTimer('Task creation');
        
        debugLog('INFO', 'Creating new task', {
            taskId,
            title: taskData.title,
            assignee: taskData.assignee,
            priority: taskData.priority,
            projectId: taskData.projectId,
            estimatedHours: taskData.estimatedHours
        });
        
        try {
            // Validate task data
            const validation = this.validateTask(taskData);
            if (!validation.valid) {
                debugLog('WARN', 'Task validation failed', {
                    taskId,
                    errors: validation.errors,
                    providedData: taskData
                });
                throw new Error('Invalid task data');
            }
            
            const task = await taskService.create(taskData);
            
            timer({
                taskId: task.id,
                projectId: task.projectId,
                complexity: this.calculateComplexity(task)
            });
            
            debugLog('INFO', 'Task created successfully', {
                taskId: task.id,
                title: task.title,
                createdBy: task.createdBy,
                dueDate: task.dueDate
            });
            
            // Track project metrics
            this.updateProjectMetrics(task.projectId, 'task_created');
            
            return task;
        } catch (error) {
            timer({ failed: true });
            debugLogException(error, 'Task creation failed', {
                taskId,
                projectId: taskData.projectId,
                validationPassed: validation?.valid
            });
            throw error;
        }
    }
    
    async updateTaskStatus(taskId, newStatus, comment = '') {
        const oldTask = await taskService.get(taskId);
        const timer = debugTimer('Task status update');
        
        debugLog('INFO', 'Updating task status', {
            taskId,
            oldStatus: oldTask.status,
            newStatus,
            hasComment: !!comment,
            updatedBy: getCurrentUserId()
        });
        
        try {
            const updatedTask = await taskService.updateStatus(taskId, newStatus, comment);
            
            timer({
                taskId,
                statusTransition: `${oldTask.status} → ${newStatus}`,
                timeInPreviousStatus: Date.now() - new Date(oldTask.statusUpdated).getTime()
            });
            
            // Log significant status changes
            if (newStatus === 'completed') {
                const completionTime = Date.now() - new Date(oldTask.createdAt).getTime();
                debugLog('INFO', 'Task completed', {
                    taskId,
                    title: updatedTask.title,
                    completionTime: `${Math.round(completionTime / 1000 / 60)} minutes`,
                    estimatedHours: oldTask.estimatedHours,
                    actualHours: updatedTask.actualHours
                });
            } else if (newStatus === 'blocked') {
                debugLog('WARN', 'Task blocked', {
                    taskId,
                    title: updatedTask.title,
                    blockingReason: comment,
                    projectId: updatedTask.projectId
                });
            }
            
            return updatedTask;
        } catch (error) {
            timer({ failed: true });
            debugLogException(error, 'Task status update failed', {
                taskId,
                attemptedStatus: newStatus,
                currentStatus: oldTask.status
            });
            throw error;
        }
    }
    
    updateProjectMetrics(projectId, event) {
        debugLog('DEBUG', 'Project metrics updated', {
            projectId,
            event,
            timestamp: new Date().toISOString()
        }, 'METRICS');
    }
}

// Team collaboration logging
function logCollaboration(action, details) {
    debugLog('INFO', `Team collaboration: ${action}`, {
        action,
        userId: getCurrentUserId(),
        teamId: getCurrentTeamId(),
        timestamp: new Date().toISOString(),
        ...details
    }, 'COLLABORATION');
}

// Usage examples
const taskManager = new TaskManager();

// Creating a task
taskManager.createTask({
    title: 'Implement user authentication',
    assignee: 'john.doe@company.com',
    priority: 'high',
    projectId: 'proj_123',
    estimatedHours: 8
});

// Team notifications
logCollaboration('commented', {
    taskId: 'task_456',
    commentLength: 145,
    mentions: ['@jane.smith', '@bob.wilson']
});

logCollaboration('file_shared', {
    fileName: 'design_mockups.fig',
    fileSize: '2.4MB',
    sharedWith: ['team_frontend', 'team_design']
});
```

---

## 🛡️ Error Handling Patterns

### 1. Network Request Wrapper

```javascript
class APIClient {
    constructor(baseURL) {
        this.baseURL = baseURL;
        configureDebugLogger({
            component: 'API_CLIENT',
            apiBaseUrl: '/debug'
        });
    }
    
    async request(endpoint, options = {}) {
        const requestId = generateRequestId();
        const timer = debugTimer(`API Request: ${endpoint}`);
        
        const requestDetails = {
            requestId,
            method: options.method || 'GET',
            endpoint,
            hasBody: !!options.body,
            headers: Object.keys(options.headers || {})
        };
        
        debugLog('INFO', 'API request started', requestDetails);
        
        try {
            const response = await fetch(this.baseURL + endpoint, {
                ...options,
                headers: {
                    'X-Request-ID': requestId,
                    ...options.headers
                }
            });
            
            const responseDetails = {
                requestId,
                status: response.status,
                statusText: response.statusText,
                contentType: response.headers.get('content-type'),
                contentLength: response.headers.get('content-length')
            };
            
            if (!response.ok) {
                const errorBody = await response.text();
                debugLog('ERROR', 'API request failed', {
                    ...responseDetails,
                    errorBody: errorBody.substring(0, 500)
                });
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }
            
            const data = await response.json();
            
            timer({
                ...responseDetails,
                responseSize: JSON.stringify(data).length
            });
            
            debugLog('INFO', 'API request completed successfully', responseDetails);
            return data;
            
        } catch (error) {
            timer({ failed: true });
            
            if (error.name === 'TypeError') {
                debugLog('ERROR', 'Network error - API request failed', {
                    requestId,
                    endpoint,
                    networkStatus: navigator.onLine ? 'online' : 'offline',
                    error: error.message
                });
            } else {
                debugLogException(error, 'API request exception', {
                    requestId,
                    endpoint,
                    method: options.method || 'GET'
                });
            }
            
            throw error;
        }
    }
}

// Usage
const api = new APIClient('https://api.example.com');

async function loadUserProfile(userId) {
    try {
        const profile = await api.request(`/users/${userId}`);
        debugLog('INFO', 'User profile loaded', {
            userId,
            profileCompleteness: calculateCompleteness(profile)
        });
        return profile;
    } catch (error) {
        debugLog('WARN', 'Using cached profile due to API failure', {
            userId,
            cacheAge: getCacheAge(userId)
        });
        return getCachedProfile(userId);
    }
}
```

---

### 2. Form Validation & Submission

```javascript
class SmartForm {
    constructor(formElement) {
        this.form = formElement;
        this.formId = formElement.id || generateFormId();
        
        configureDebugLogger({
            component: 'FORM_HANDLER'
        });
        
        this.setupEventListeners();
        
        debugLog('INFO', 'Smart form initialized', {
            formId: this.formId,
            fieldCount: this.form.elements.length,
            hasValidation: this.hasValidation()
        });
    }
    
    setupEventListeners() {
        // Track field interactions
        this.form.addEventListener('focusin', (e) => {
            if (e.target.matches('input, select, textarea')) {
                debugLog('DEBUG', 'Field focused', {
                    formId: this.formId,
                    fieldName: e.target.name,
                    fieldType: e.target.type,
                    hasValue: !!e.target.value
                });
            }
        });
        
        // Track validation errors
        this.form.addEventListener('invalid', (e) => {
            debugLog('WARN', 'Field validation failed', {
                formId: this.formId,
                fieldName: e.target.name,
                validityState: this.getValidityState(e.target),
                fieldValue: e.target.value ? 'has_value' : 'empty'
            });
        }, true);
        
        // Handle form submission
        this.form.addEventListener('submit', (e) => {
            this.handleSubmission(e);
        });
    }
    
    async handleSubmission(e) {
        e.preventDefault();
        
        const submissionId = generateSubmissionId();
        const timer = debugTimer('Form submission');
        
        const formData = new FormData(this.form);
        const fields = Object.fromEntries(formData.entries());
        
        debugLog('INFO', 'Form submission started', {
            formId: this.formId,
            submissionId,
            fieldCount: Object.keys(fields).length,
            hasFiles: this.hasFileUploads(),
            userAgent: navigator.userAgent
        });
        
        try {
            // Client-side validation
            const validation = this.validateForm(fields);
            if (!validation.valid) {
                debugLog('WARN', 'Client-side validation failed', {
                    formId: this.formId,
                    submissionId,
                    errors: validation.errors,
                    fieldsWithErrors: validation.errorFields
                });
                this.showValidationErrors(validation.errors);
                return;
            }
            
            // Submit to server
            const response = await fetch(this.form.action, {
                method: this.form.method || 'POST',
                body: formData,
                headers: {
                    'X-Submission-ID': submissionId
                }
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                debugLog('ERROR', 'Server-side form validation failed', {
                    formId: this.formId,
                    submissionId,
                    serverErrors: errorData.errors,
                    statusCode: response.status
                });
                this.showServerErrors(errorData.errors);
                return;
            }
            
            const result = await response.json();
            
            timer({
                submissionId,
                success: true,
                redirectUrl: result.redirectUrl
            });
            
            debugLog('INFO', 'Form submitted successfully', {
                formId: this.formId,
                submissionId,
                responseMessage: result.message,
                nextAction: result.redirectUrl ? 'redirect' : 'stay'
            });
            
            this.handleSuccess(result);
            
        } catch (error) {
            timer({ failed: true });
            debugLogException(error, 'Form submission failed', {
                formId: this.formId,
                submissionId,
                networkStatus: navigator.onLine ? 'online' : 'offline'
            });
            this.handleError(error);
        }
    }
    
    getValidityState(field) {
        const validity = field.validity;
        return {
            valid: validity.valid,
            valueMissing: validity.valueMissing,
            typeMismatch: validity.typeMismatch,
            patternMismatch: validity.patternMismatch,
            tooLong: validity.tooLong,
            tooShort: validity.tooShort
        };
    }
}

// Usage
const contactForm = new SmartForm(document.getElementById('contact-form'));
const registrationForm = new SmartForm(document.getElementById('registration-form'));
```

---

## 📊 Analytics & Monitoring

### 1. Performance Monitoring

```javascript
class PerformanceMonitor {
    constructor() {
        configureDebugLogger({
            component: 'PERFORMANCE'
        });
        
        this.startMonitoring();
    }
    
    startMonitoring() {
        // Monitor page load performance
        window.addEventListener('load', () => {
            setTimeout(() => this.logPageLoadMetrics(), 100);
        });
        
        // Monitor long tasks
        if ('PerformanceObserver' in window) {
            const longTaskObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    debugLog('WARN', 'Long task detected', {
                        duration: Math.round(entry.duration),
                        startTime: Math.round(entry.startTime),
                        name: entry.name,
                        url: window.location.href
                    });
                }
            });
            longTaskObserver.observe({ entryTypes: ['longtask'] });
        }
        
        // Monitor memory usage (if available)
        if ('memory' in performance) {
            setInterval(() => this.logMemoryUsage(), 30000); // Every 30 seconds
        }
    }
    
    logPageLoadMetrics() {
        const navigation = performance.getEntriesByType('navigation')[0];
        const paint = performance.getEntriesByType('paint');
        
        const metrics = {
            url: window.location.href,
            domContentLoaded: Math.round(navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart),
            loadComplete: Math.round(navigation.loadEventEnd - navigation.loadEventStart),
            domInteractive: Math.round(navigation.domInteractive - navigation.fetchStart),
            firstPaint: paint.find(p => p.name === 'first-paint')?.startTime,
            firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime,
            transferSize: navigation.transferSize,
            resourceCount: performance.getEntriesByType('resource').length
        };
        
        debugLog('INFO', 'Page load performance metrics', metrics);
        
        // Flag slow page loads
        if (metrics.loadComplete > 3000) {
            debugLog('WARN', 'Slow page load detected', {
                loadTime: metrics.loadComplete,
                url: window.location.href,
                connectionType: navigator.connection?.effectiveType
            });
        }
    }
    
    logMemoryUsage() {
        const memory = performance.memory;
        const usage = {
            usedJSHeapSize: Math.round(memory.usedJSHeapSize / 1024 / 1024), // MB
            totalJSHeapSize: Math.round(memory.totalJSHeapSize / 1024 / 1024), // MB
            jsHeapSizeLimit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024), // MB
            usage: Math.round((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100) // %
        };
        
        debugLog('DEBUG', 'Memory usage', usage);
        
        // Flag high memory usage
        if (usage.usage > 80) {
            debugLog('WARN', 'High memory usage detected', {
                memoryUsage: `${usage.usage}%`,
                usedMB: usage.usedJSHeapSize,
                url: window.location.href
            });
        }
    }
    
    measureOperation(name, operation) {
        return async (...args) => {
            const timer = debugTimer(name);
            try {
                const result = await operation(...args);
                timer({ success: true });
                return result;
            } catch (error) {
                timer({ failed: true });
                throw error;
            }
        };
    }
}

// Usage
const monitor = new PerformanceMonitor();

// Wrap expensive operations
const expensiveOperation = monitor.measureOperation('Data processing', async (data) => {
    // Your expensive operation here
    return processLargeDataset(data);
});
```

---

### 2. User Behavior Analytics

```javascript
class BehaviorTracker {
    constructor() {
        configureDebugLogger({
            component: 'USER_BEHAVIOR'
        });
        
        this.sessionStart = Date.now();
        this.pageViews = 0;
        this.interactions = 0;
        
        this.initializeTracking();
    }
    
    initializeTracking() {
        // Track page visibility changes
        document.addEventListener('visibilitychange', () => {
            debugLog('INFO', 'Page visibility changed', {
                hidden: document.hidden,
                visibilityState: document.visibilityState,
                sessionDuration: Date.now() - this.sessionStart
            });
        });
        
        // Track scroll behavior
        let scrollTimer;
        window.addEventListener('scroll', () => {
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(() => {
                this.logScrollPosition();
            }, 250);
        });
        
        // Track clicks and form interactions
        document.addEventListener('click', (e) => {
            this.trackInteraction('click', e.target);
        });
        
        document.addEventListener('submit', (e) => {
            this.trackInteraction('form_submit', e.target);
        });
        
        // Track time on page
        window.addEventListener('beforeunload', () => {
            this.logSessionEnd();
        });
    }
    
    trackInteraction(type, element) {
        this.interactions++;
        
        const elementInfo = {
            tagName: element.tagName,
            id: element.id,
            className: element.className,
            textContent: element.textContent?.substring(0, 50),
            dataset: { ...element.dataset }
        };
        
        debugLog('INFO', `User interaction: ${type}`, {
            type,
            element: elementInfo,
            interactionCount: this.interactions,
            sessionDuration: Date.now() - this.sessionStart,
            pageX: event.pageX,
            pageY: event.pageY,
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight
            }
        });
    }
    
    logScrollPosition() {
        const scrollPercent = Math.round(
            (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100
        );
        
        debugLog('DEBUG', 'Scroll position', {
            scrollY: window.scrollY,
            scrollPercent: Math.min(scrollPercent, 100),
            pageHeight: document.body.scrollHeight,
            viewportHeight: window.innerHeight
        });
    }
    
    logSessionEnd() {
        const sessionDuration = Date.now() - this.sessionStart;
        
        debugLog('INFO', 'Session ended', {
            sessionDuration: Math.round(sessionDuration / 1000), // seconds
            pageViews: this.pageViews,
            interactions: this.interactions,
            averageInteractionRate: Math.round(this.interactions / (sessionDuration / 60000)), // per minute
            exitPage: window.location.href
        });
    }
}

// Initialize behavior tracking
const behaviorTracker = new BehaviorTracker();
```

---

These examples demonstrate how the Universal Debug Logger can provide comprehensive insights into application behavior, user interactions, performance metrics, and error patterns across different types of applications and use cases.