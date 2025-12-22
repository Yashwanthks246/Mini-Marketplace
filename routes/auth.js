// Authentication routes - handles user registration, login, and logout
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { database: db } = require('../db');

// SALT ROUNDS for bcrypt password hashing
// Higher number = more secure but slower
const SALT_ROUNDS = 10;

// Strong password validation function
// Checks for minimum 8 characters, uppercase, lowercase, number, and special character
function validatePasswordStrength(password) {
    const minLength = 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[@#$%!&*]/.test(password);

    const errors = [];

    if (password.length < minLength) {
        errors.push(`Password must be at least ${minLength} characters long`);
    }
    if (!hasUppercase) {
        errors.push('Password must contain at least one uppercase letter (A-Z)');
    }
    if (!hasLowercase) {
        errors.push('Password must contain at least one lowercase letter (a-z)');
    }
    if (!hasNumber) {
        errors.push('Password must contain at least one number (0-9)');
    }
    if (!hasSpecialChar) {
        errors.push('Password must contain at least one special character (@#$%!&*)');
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

// POST /api/auth/register - Register a new user
// Body: { username, password, role }
router.post('/register', async (req, res) => {
    const { username, password, role } = req.body;

    // Basic validation
    if (!username || !password || !role) {
        return res.status(400).json({ 
            success: false, 
            message: 'All fields are required' 
        });
    }

    // Validate username (minimum 3 characters)
    if (username.length < 3) {
        return res.status(400).json({ 
            success: false, 
            message: 'Username must be at least 3 characters long' 
        });
    }

    // Validate role value
    if (role !== 'buyer' && role !== 'seller') {
        return res.status(400).json({ 
            success: false, 
            message: 'Invalid role. Must be either "buyer" or "seller"' 
        });
    }

    // Validate password strength (ENHANCED VALIDATION)
    const passwordValidation = validatePasswordStrength(password);
    if (!passwordValidation.isValid) {
        return res.status(400).json({ 
            success: false, 
            message: 'Password does not meet security requirements',
            errors: passwordValidation.errors
        });
    }

    try {
        // Hash password using bcrypt for security
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

        // Insert new user into database with role (no email)
        const query = `INSERT INTO users (username, password, role) VALUES (?, ?, ?)`;
        
        try {
            const result = db.prepare(query).run(username, hashedPassword, role);
            
            // Success - user registered
            res.status(201).json({ 
                success: true, 
                message: `User registered successfully as ${role}`,
                userId: result.lastInsertRowid 
            });
        } catch (dbErr) {
            // Check for duplicate username
            if (dbErr.message.includes('UNIQUE')) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Username already exists. Please choose a different username.' 
                });
            }
            console.error('Registration error:', dbErr.message);
            return res.status(500).json({ 
                success: false, 
                message: 'Error registering user' 
            });
        }
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during registration' 
        });
    }
});

// POST /api/auth/login - Login user and create session
// Body: { username, password }
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    // Basic validation
    if (!username || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Username and password are required' 
        });
    }

    try {
        // Find user in database
        const query = `SELECT * FROM users WHERE username = ?`;
        const user = db.prepare(query).get(username);

        // Check if user exists
        if (!user) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }

        // Compare provided password with hashed password
        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }

        // Password correct - create session with role
        req.session.userId = user.id;
        req.session.username = user.username;
        req.session.role = user.role;

        res.json({ 
            success: true, 
            message: 'Login successful',
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during login' 
        });
    }
});

// POST /api/auth/logout - Logout user and destroy session
router.post('/logout', (req, res) => {
    // Destroy session
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
            return res.status(500).json({ 
                success: false, 
                message: 'Error logging out' 
            });
        }

        res.json({ 
            success: true, 
            message: 'Logged out successfully' 
        });
    });
});

// GET /api/auth/check - Check if user is logged in
router.get('/check', (req, res) => {
    if (req.session.userId) {
        res.json({ 
            loggedIn: true, 
            userId: req.session.userId,
            username: req.session.username,
            role: req.session.role || 'buyer'
        });
    } else {
        res.json({ 
            loggedIn: false 
        });
    }
});

module.exports = router;
