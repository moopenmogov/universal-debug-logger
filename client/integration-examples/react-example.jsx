import React, { useEffect, useState, useCallback } from 'react';

// Import the debug logger (adjust path as needed)
import { 
    debugLog, 
    debugLogError, 
    debugLogException, 
    debugTimer, 
    configureDebugLogger 
} from '../debug-logger.js';

// Configure debug logger for React app
configureDebugLogger({
    component: 'REACT_APP',
    apiBaseUrl: process.env.REACT_APP_DEBUG_API || 'http://localhost:3001/api/debug',
    enableConsoleLogging: process.env.NODE_ENV === 'development',
    enableRemoteLogging: true
});

// Custom hook for debug logging
function useDebugLogger(componentName) {
    const log = useCallback((level, message, data) => {
        debugLog(level, message, data, componentName);
    }, [componentName]);

    const logError = useCallback((error, context, data) => {
        debugLogException(error, context, data, componentName);
    }, [componentName]);

    const timer = useCallback((operationName) => {
        return debugTimer(operationName, componentName);
    }, [componentName]);

    return { log, logError, timer };
}

// Example React component with comprehensive logging
function UserProfile({ userId }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    const { log, logError, timer } = useDebugLogger('USER_PROFILE');

    // Log component lifecycle
    useEffect(() => {
        log('INFO', 'UserProfile component mounted', { 
            userId,
            timestamp: new Date().toISOString()
        });

        return () => {
            log('INFO', 'UserProfile component unmounting', { userId });
        };
    }, [userId, log]);

    // Load user data with comprehensive logging
    useEffect(() => {
        if (!userId) {
            log('WARN', 'UserProfile rendered without userId');
            return;
        }

        const loadUser = async () => {
            const loadTimer = timer('Load user data');
            
            log('INFO', 'Starting user data load', { 
                userId,
                cacheAvailable: !!getUserFromCache(userId)
            });

            try {
                setLoading(true);
                setError(null);

                // Simulate API call
                const response = await fetch(`/api/users/${userId}`);
                
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }

                const userData = await response.json();
                
                loadTimer({
                    userId,
                    dataSize: JSON.stringify(userData).length,
                    profileComplete: isProfileComplete(userData)
                });

                log('INFO', 'User data loaded successfully', {
                    userId,
                    userName: userData.name,
                    lastLogin: userData.lastLogin,
                    profileCompleteness: calculateCompleteness(userData)
                });

                setUser(userData);
            } catch (err) {
                loadTimer({ failed: true });
                
                logError(err, 'Failed to load user data', {
                    userId,
                    networkStatus: navigator.onLine ? 'online' : 'offline',
                    retryable: err.name === 'TypeError' // Network errors are retryable
                });

                setError(err.message);
                
                // Try to use cached data as fallback
                const cachedUser = getUserFromCache(userId);
                if (cachedUser) {
                    log('INFO', 'Using cached user data as fallback', {
                        userId,
                        cacheAge: getCacheAge(userId)
                    });
                    setUser(cachedUser);
                }
            } finally {
                setLoading(false);
            }
        };

        loadUser();
    }, [userId, log, logError, timer]);

    // Handle user interactions with logging
    const handleEditProfile = useCallback(() => {
        log('INFO', 'User initiated profile edit', {
            userId,
            currentData: {
                hasAvatar: !!user?.avatar,
                profileComplete: isProfileComplete(user)
            }
        });

        // Navigate to edit page or open modal
        // This would trigger additional logging in the edit component
    }, [user, userId, log]);

    const handleContactUser = useCallback((method) => {
        log('INFO', 'User initiated contact', {
            userId,
            contactMethod: method,
            targetUser: user?.name
        });

        // Handle contact logic
    }, [user, userId, log]);

    // Render with error boundary logging
    if (loading) {
        return (
            <div className="user-profile loading">
                <div>Loading user profile...</div>
            </div>
        );
    }

    if (error && !user) {
        log('ERROR', 'UserProfile in error state', {
            userId,
            error,
            hasCachedData: false
        });

        return (
            <div className="user-profile error">
                <h3>Error loading profile</h3>
                <p>{error}</p>
                <button onClick={() => window.location.reload()}>
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="user-profile">
            <div className="profile-header">
                <img 
                    src={user.avatar || '/default-avatar.png'} 
                    alt={`${user.name}'s avatar`}
                    onError={() => log('WARN', 'Avatar failed to load', { userId })}
                />
                <h2>{user.name}</h2>
                <p>{user.email}</p>
            </div>

            <div className="profile-actions">
                <button onClick={handleEditProfile}>
                    Edit Profile
                </button>
                <button onClick={() => handleContactUser('email')}>
                    Send Email
                </button>
                <button onClick={() => handleContactUser('message')}>
                    Send Message
                </button>
            </div>

            <div className="profile-details">
                <h3>Profile Information</h3>
                <div>
                    <strong>Joined:</strong> {formatDate(user.createdAt)}
                </div>
                <div>
                    <strong>Last Active:</strong> {formatDate(user.lastLogin)}
                </div>
                <div>
                    <strong>Profile Completeness:</strong> {calculateCompleteness(user)}%
                </div>
            </div>

            {error && (
                <div className="error-notice">
                    Note: Some data may be from cache due to connection issues.
                </div>
            )}
        </div>
    );
}

// Error boundary with logging
class ProfileErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        debugLogException(error, 'React error boundary caught error', {
            errorInfo,
            componentStack: errorInfo.componentStack,
            userId: this.props.userId
        }, 'ERROR_BOUNDARY');
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="error-boundary">
                    <h3>Something went wrong</h3>
                    <p>The user profile component encountered an error.</p>
                    <button onClick={() => this.setState({ hasError: false, error: null })}>
                        Try Again
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

// Main App component with logging setup
function App() {
    const [currentUserId, setCurrentUserId] = useState(null);
    
    useEffect(() => {
        // Log app initialization
        debugLog('INFO', 'React app initialized', {
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight
            }
        });

        // Get current user ID (from auth, URL params, etc.)
        const userId = getCurrentUserId();
        setCurrentUserId(userId);

        if (userId) {
            debugLog('INFO', 'User session detected', { userId });
        } else {
            debugLog('INFO', 'No active user session');
        }
    }, []);

    // Global error handler
    useEffect(() => {
        const handleError = (event) => {
            debugLogException(event.error, 'Unhandled error in React app', {
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno
            }, 'GLOBAL_ERROR');
        };

        const handleUnhandledRejection = (event) => {
            debugLog('ERROR', 'Unhandled promise rejection', {
                reason: event.reason?.toString(),
                promise: event.promise?.toString()
            }, 'GLOBAL_ERROR');
        };

        window.addEventListener('error', handleError);
        window.addEventListener('unhandledrejection', handleUnhandledRejection);

        return () => {
            window.removeEventListener('error', handleError);
            window.removeEventListener('unhandledrejection', handleUnhandledRejection);
        };
    }, []);

    return (
        <div className="app">
            <header>
                <h1>User Management App</h1>
            </header>

            <main>
                {currentUserId ? (
                    <ProfileErrorBoundary userId={currentUserId}>
                        <UserProfile userId={currentUserId} />
                    </ProfileErrorBoundary>
                ) : (
                    <div>Please log in to view your profile.</div>
                )}
            </main>
        </div>
    );
}

// Utility functions (implement based on your app's needs)
function getCurrentUserId() {
    // Implement based on your authentication system
    return '12345'; // Example
}

function getUserFromCache(userId) {
    // Implement cache lookup
    const cached = localStorage.getItem(`user_${userId}`);
    return cached ? JSON.parse(cached) : null;
}

function getCacheAge(userId) {
    // Implement cache age calculation
    const cacheTime = localStorage.getItem(`user_${userId}_timestamp`);
    return cacheTime ? Date.now() - parseInt(cacheTime) : null;
}

function isProfileComplete(user) {
    // Implement profile completeness check
    return user && user.name && user.email && user.avatar;
}

function calculateCompleteness(user) {
    // Implement completeness percentage calculation
    if (!user) return 0;
    
    const fields = ['name', 'email', 'avatar', 'bio', 'phone'];
    const completed = fields.filter(field => user[field]).length;
    return Math.round((completed / fields.length) * 100);
}

function formatDate(dateString) {
    // Implement date formatting
    return new Date(dateString).toLocaleDateString();
}

export default App;