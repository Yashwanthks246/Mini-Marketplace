// Product routes - handles product CRUD operations
const express = require('express');
const router = express.Router();
const { database: db } = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer storage for image uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, '../public/uploads');
        // Ensure uploads directory exists
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Generate unique filename: timestamp-random-originalname
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter to accept only JPG, JPEG, and PNG images
const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only JPG, JPEG, and PNG images are allowed'), false);
    }
};

// Configure multer with storage, filter, and size limits
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024 // 2MB max file size
    }
});

// Middleware to check if user is authenticated
// Protects routes that require login
const requireAuth = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ 
            success: false, 
            message: 'Please login to continue' 
        });
    }
    next();
};

// Middleware to check if user is a seller
// Only sellers can add/modify products
const requireSeller = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ 
            success: false, 
            message: 'Please login to continue' 
        });
    }
    if (req.session.role !== 'seller') {
        return res.status(403).json({ 
            success: false, 
            message: 'Access denied. Only sellers can perform this action' 
        });
    }
    next();
};

// Middleware to check if user is a buyer
// Optional - for buyer-specific routes
const requireBuyer = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ 
            success: false, 
            message: 'Please login to continue' 
        });
    }
    if (req.session.role !== 'buyer') {
        return res.status(403).json({ 
            success: false, 
            message: 'Access denied. Only buyers can perform this action' 
        });
    }
    next();
};

// POST /api/products - Add a new product (SELLER ONLY)
router.post('/', requireSeller, upload.single('image'), (req, res) => {
    const { name, category, price, condition, description, contact } = req.body;
    const userId = req.session.userId;
    const image = req.file ? req.file.filename : null;

    // Validate that image was uploaded (mandatory)
    if (!image) {
        return res.status(400).json({ 
            success: false, 
            message: 'Product image is required' 
        });
    }

    // Validate required fields
    if (!name || !category || !price || !condition || !contact) {
        // Delete uploaded file if validation fails
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        return res.status(400).json({ 
            success: false, 
            message: 'Please fill in all required fields' 
        });
    }

    // Validate price is a positive number
    if (isNaN(price) || price <= 0) {
        // Delete uploaded file if validation fails
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        return res.status(400).json({ 
            success: false, 
            message: 'Price must be a positive number' 
        });
    }

    // Insert product into database with image and default status
    const query = `
        INSERT INTO products (user_id, name, category, price, condition, description, contact, image, status) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')
    `;

    try {
        const result = db.prepare(query).run(userId, name, category, price, condition, description, contact, image);

        res.status(201).json({ 
            success: true, 
            message: 'Product added successfully',
            productId: result.lastInsertRowid 
        });
    } catch (err) {
        console.error('Error adding product:', err.message);
        // Delete uploaded file if database insert fails
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        return res.status(500).json({ 
            success: false, 
            message: 'Error adding product' 
        });
    }
});

// GET /api/products - Get all products with optional search and filters
// Only shows ACTIVE products from SELLER accounts in public listings
// FEATURE 5: Auto-expiry - excludes products older than 30 days
router.get('/', (req, res) => {
    const { search, category, sort } = req.query;

    // Build dynamic SQL query based on filters
    // Filter to show only active products from sellers (enforce data integrity)
    // FEATURE 5: Exclude expired products (older than 30 days)
    let query = `
        SELECT p.*, u.username,
               (SELECT COUNT(*) FROM products WHERE user_id = p.user_id AND status = 'active') as seller_product_count
        FROM products p 
        JOIN users u ON p.user_id = u.id 
        WHERE p.status = 'active' 
        AND u.role = 'seller'
        AND julianday('now') - julianday(p.created_at) <= 30
    `;
    const params = [];

    // Add search filter (searches in product name)
    if (search) {
        query += ` AND p.name LIKE ?`;
        params.push(`%${search}%`);
    }

    // Add category filter
    if (category && category !== 'all') {
        query += ` AND p.category = ?`;
        params.push(category);
    }

    // Add sorting (default: newest first, optional: price low to high)
    if (sort === 'price_asc') {
        query += ` ORDER BY p.price ASC`;
    } else if (sort === 'price_desc') {
        query += ` ORDER BY p.price DESC`;
    } else {
        query += ` ORDER BY p.created_at DESC`;
    }

    // Execute query
    try {
        const products = db.prepare(query).all(...params);

        res.json({ 
            success: true, 
            products 
        });
    } catch (err) {
        console.error('Error fetching products:', err.message);
        return res.status(500).json({ 
            success: false, 
            message: 'Error fetching products' 
        });
    }
});

// GET /api/products/my - Get products posted by logged-in user (SELLER ONLY)
// Shows ALL products (active and inactive) for the seller
// FEATURE 5: Also shows expired products (with flag for reactivation)
router.get('/my', requireSeller, (req, res) => {
    const userId = req.session.userId;

    const query = `
        SELECT *,
               (julianday('now') - julianday(created_at)) as days_old,
               CASE 
                   WHEN status = 'active' AND (julianday('now') - julianday(created_at)) > 30 THEN 'expired'
                   ELSE status
               END as display_status
        FROM products 
        WHERE user_id = ? 
        ORDER BY created_at DESC
    `;

    try {
        const products = db.prepare(query).all(userId);

        res.json({ 
            success: true, 
            products 
        });
    } catch (err) {
        console.error('Error fetching user products:', err.message);
        return res.status(500).json({ 
            success: false, 
            message: 'Error fetching your products' 
        });
    }
});

// PUT /api/products/:id/status - Update product status (SELLER ONLY)
// Only the owner can change their product status
// FEATURE 5: Allow reactivation of expired products
router.put('/:id/status', requireSeller, (req, res) => {
    const productId = req.params.id;
    const userId = req.session.userId;
    const { status } = req.body;

    // Validate status value
    if (!status || (status !== 'active' && status !== 'inactive')) {
        return res.status(400).json({ 
            success: false, 
            message: 'Invalid status. Must be "active" or "inactive"' 
        });
    }

    try {
        // Check if product exists and belongs to user
        const checkQuery = `SELECT * FROM products WHERE id = ?`;
        const product = db.prepare(checkQuery).get(productId);

        if (!product) {
            return res.status(404).json({ 
                success: false, 
                message: 'Product not found' 
            });
        }

        // Check if user owns this product
        if (product.user_id !== userId) {
            return res.status(403).json({ 
                success: false, 
                message: 'You can only update your own products' 
            });
        }

        // FEATURE 5: If reactivating, update created_at to current date (reset expiry timer)
        if (status === 'active' && product.status === 'inactive') {
            const updateQuery = `UPDATE products SET status = ?, created_at = CURRENT_TIMESTAMP WHERE id = ?`;
            db.prepare(updateQuery).run(status, productId);
        } else {
            // Normal status update
            const updateQuery = `UPDATE products SET status = ? WHERE id = ?`;
            db.prepare(updateQuery).run(status, productId);
        }

        res.json({ 
            success: true, 
            message: `Product marked as ${status}`,
            status: status
        });
    } catch (err) {
        console.error('Error updating product status:', err.message);
        return res.status(500).json({ 
            success: false, 
            message: 'Error updating product status' 
        });
    }
});

// DELETE /api/products/:id - Delete a product (SELLER ONLY)
// Only the owner can delete their own product
router.delete('/:id', requireSeller, (req, res) => {
    const productId = req.params.id;
    const userId = req.session.userId;

    try {
        // First check if product exists and belongs to user
        const checkQuery = `SELECT * FROM products WHERE id = ?`;
        const product = db.prepare(checkQuery).get(productId);

        if (!product) {
            return res.status(404).json({ 
                success: false, 
                message: 'Product not found' 
            });
        }

        // Check if user owns this product
        if (product.user_id !== userId) {
            return res.status(403).json({ 
                success: false, 
                message: 'You can only delete your own products' 
            });
        }

        // Delete the product
        const deleteQuery = `DELETE FROM products WHERE id = ?`;
        db.prepare(deleteQuery).run(productId);

        res.json({ 
            success: true, 
            message: 'Product deleted successfully' 
        });
    } catch (err) {
        console.error('Error deleting product:', err.message);
        return res.status(500).json({ 
            success: false, 
            message: 'Error deleting product' 
        });
    }
});

// GET /api/products/:id - Get single product details
router.get('/:id', (req, res) => {
    const productId = req.params.id;

    const query = `
        SELECT p.*, u.username 
        FROM products p 
        JOIN users u ON p.user_id = u.id 
        WHERE p.id = ?
        AND u.role = 'seller'
    `;

    try {
        const product = db.prepare(query).get(productId);

        if (!product) {
            return res.status(404).json({ 
                success: false, 
                message: 'Product not found' 
            });
        }

        res.json({ 
            success: true, 
            product 
        });
    } catch (err) {
        console.error('Error fetching product:', err.message);
        return res.status(500).json({ 
            success: false, 
            message: 'Error fetching product' 
        });
    }
});

// GET /api/products/:id/details - Get product with additional analysis
// FEATURE 2: Seller trust level (product count)
// FEATURE 3: Price fairness indicator (category average)
// FIX ISSUE 4: Protect route - buyers only
router.get('/:id/details', requireBuyer, (req, res) => {
    const productId = req.params.id;

    try {
        // Get product details with seller info
        const productQuery = `
            SELECT p.*, u.username,
                   (SELECT COUNT(*) FROM products WHERE user_id = p.user_id AND status = 'active') as seller_product_count
            FROM products p 
            JOIN users u ON p.user_id = u.id 
            WHERE p.id = ?
            AND u.role = 'seller'
        `;
        
        const product = db.prepare(productQuery).get(productId);

        if (!product) {
            return res.status(404).json({ 
                success: false, 
                message: 'Product not found' 
            });
        }

        // FEATURE 3: Calculate category average price for price fairness indicator
        const avgPriceQuery = `
            SELECT AVG(price) as average_price
            FROM products p
            JOIN users u ON p.user_id = u.id
            WHERE p.category = ?
            AND p.status = 'active'
            AND u.role = 'seller'
            AND p.id != ?
        `;
        
        const avgPriceResult = db.prepare(avgPriceQuery).get(product.category, productId);
        // FIX ISSUE 5: Ensure average price is properly calculated and returned
        const categoryAveragePrice = avgPriceResult?.average_price || 0;

        res.json({ 
            success: true, 
            product,
            categoryAveragePrice: parseFloat(categoryAveragePrice)
        });
    } catch (err) {
        console.error('Error fetching product details:', err.message);
        return res.status(500).json({ 
            success: false, 
            message: 'Error fetching product details' 
        });
    }
});

// Error handler for multer errors
router.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'File size exceeds 2MB limit'
            });
        }
        return res.status(400).json({
            success: false,
            message: 'File upload error: ' + err.message
        });
    } else if (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
    next();
});

module.exports = router;

