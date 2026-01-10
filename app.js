// Main Express application - Mini Second-Hand Goods Marketplace
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const { initDatabase } = require('./db'); // Initialize database

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize database before starting server
initDatabase().then(() => {
    console.log('Database initialized');
    startServer();
}).catch(err => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
});

function startServer() {
    // Middleware Configuration

    // Parse JSON bodies (for API requests)
    app.use(bodyParser.json());

    // Parse URL-encoded bodies (for form submissions)
    app.use(bodyParser.urlencoded({ extended: true }));

    // Serve static files (CSS, JS, images)
    app.use(express.static(path.join(__dirname, 'public')));

    // Session configuration for user authentication
    // Secret should be changed in production
    app.use(session({
        secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 1000 * 60 * 60 * 24, // 24 hours
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production' // Enable in production with HTTPS
        }
    }));

    // API Routes

    // Authentication routes (register, login, logout)
    const authRoutes = require('./routes/auth');
    app.use('/api/auth', authRoutes);

    // Product routes (add, list, search, delete)
    const productRoutes = require('./routes/products');
    app.use('/api/products', productRoutes);

    // Message routes (buyer-seller messaging)
    const messageRoutes = require('./routes/messages');
    app.use('/api/messages', messageRoutes);

    // Serve HTML Pages

    // Home page - displays all products
    app.get('/', (req, res) => {
        res.sendFile(path.join(__dirname, 'views', 'index.html'));
    });

    // Login page
    app.get('/login', (req, res) => {
        res.sendFile(path.join(__dirname, 'views', 'login.html'));
    });

    // Registration page
    app.get('/register', (req, res) => {
        res.sendFile(path.join(__dirname, 'views', 'register.html'));
    });

    // Add product page (requires login)
    app.get('/add-product', (req, res) => {
        res.sendFile(path.join(__dirname, 'views', 'add-product.html'));
    });

    // My products page (requires login)
    app.get('/my-products', (req, res) => {
        res.sendFile(path.join(__dirname, 'views', 'my-products.html'));
    });

    // My messages page (requires login - buyer only)
    app.get('/my-messages', (req, res) => {
        res.sendFile(path.join(__dirname, 'views', 'my-messages.html'));
    });

    // 404 handler - catch all other routes
    app.use((req, res) => {
        res.status(404).json({ 
            success: false, 
            message: 'Route not found' 
        });
    });

    // Error handling middleware
    app.use((err, req, res, next) => {
        console.error('Server error:', err.stack);
        res.status(500).json({ 
            success: false, 
            message: 'Something went wrong on the server' 
        });
    });

    // Start server
    app.listen(PORT, () => {
        console.log(`\n✅ Server running successfully!`);
        console.log(`📦 Marketplace is ready!`);
        console.log(`🌐 Open in browser: http://localhost:${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV || 'development'}\n`);
    });
}

// Export for Vercel serverless
module.exports = app;
