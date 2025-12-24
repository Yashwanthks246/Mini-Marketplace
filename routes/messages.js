// Messages routes - handles buyer-seller messaging
const express = require('express');
const router = express.Router();
const { database: db } = require('../db');

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ 
            success: false, 
            message: 'Please login to continue' 
        });
    }
    next();
};

// POST /api/messages - Send a message to seller
// Only buyers can send messages
router.post('/', requireAuth, (req, res) => {
    const { productId, message } = req.body;
    const senderId = req.session.userId;
    const senderRole = req.session.role;

    // Validate input
    if (!productId || !message || !message.trim()) {
        return res.status(400).json({ 
            success: false, 
            message: 'Product ID and message are required' 
        });
    }

    // Only buyers can send messages
    if (senderRole !== 'buyer') {
        return res.status(403).json({ 
            success: false, 
            message: 'Only buyers can send messages to sellers' 
        });
    }

    try {
        // Get product and its seller
        const product = db.prepare(`
            SELECT p.*, u.id as seller_id, u.role as seller_role
            FROM products p
            JOIN users u ON p.user_id = u.id
            WHERE p.id = ?
        `).get(productId);

        if (!product) {
            return res.status(404).json({ 
                success: false, 
                message: 'Product not found' 
            });
        }

        // Prevent messaging yourself
        if (senderId === product.seller_id) {
            return res.status(400).json({ 
                success: false, 
                message: 'You cannot message yourself' 
            });
        }

        // Ensure receiver is a seller
        if (product.seller_role !== 'seller') {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid product seller' 
            });
        }

        // Insert message
        const insertQuery = `
            INSERT INTO messages (product_id, sender_id, receiver_id, message)
            VALUES (?, ?, ?, ?)
        `;
        
        const result = db.prepare(insertQuery).run(
            productId,
            senderId,
            product.seller_id,
            message.trim()
        );

        res.json({ 
            success: true, 
            message: 'Message sent successfully',
            messageId: result.lastInsertRowid
        });

    } catch (err) {
        console.error('Error sending message:', err.message);
        return res.status(500).json({ 
            success: false, 
            message: 'Error sending message' 
        });
    }
});

// GET /api/messages/received - Get messages received by seller
// Only sellers can view their received messages
router.get('/received', requireAuth, (req, res) => {
    const userId = req.session.userId;
    const userRole = req.session.role;

    // Only sellers can view received messages
    if (userRole !== 'seller') {
        return res.status(403).json({ 
            success: false, 
            message: 'Only sellers can view received messages' 
        });
    }

    try {
        // Get all messages for seller's products with sender info
        // Fixed: Removed u.email since users table only has username
        // Filter out messages deleted by seller
        const messagesQuery = `
            SELECT 
                m.id,
                m.product_id,
                m.sender_id,
                m.message,
                m.created_at,
                p.name as product_title,
                p.category as product_category,
                u.username as sender_username
            FROM messages m
            JOIN products p ON m.product_id = p.id
            JOIN users u ON m.sender_id = u.id
            WHERE m.receiver_id = ? 
            AND (m.deleted_by_seller = 0 OR m.deleted_by_seller IS NULL)
            ORDER BY m.created_at DESC
        `;

        const messages = db.prepare(messagesQuery).all(userId);

        res.json({ 
            success: true, 
            messages 
        });

    } catch (err) {
        console.error('Error fetching messages:', err.message);
        return res.status(500).json({ 
            success: false, 
            message: 'Error fetching messages' 
        });
    }
});

// GET /api/messages/product/:productId - Get messages for a specific product
// Only product owner (seller) can view
router.get('/product/:productId', requireAuth, (req, res) => {
    const productId = req.params.productId;
    const userId = req.session.userId;
    const userRole = req.session.role;

    // Only sellers can view messages
    if (userRole !== 'seller') {
        return res.status(403).json({ 
            success: false, 
            message: 'Only sellers can view messages' 
        });
    }

    try {
        // Verify product ownership
        const product = db.prepare('SELECT user_id FROM products WHERE id = ?').get(productId);

        if (!product) {
            return res.status(404).json({ 
                success: false, 
                message: 'Product not found' 
            });
        }

        if (product.user_id !== userId) {
            return res.status(403).json({ 
                success: false, 
                message: 'You can only view messages for your own products' 
            });
        }

        // Get messages for this product
        const messagesQuery = `
            SELECT 
                m.id,
                m.message,
                m.created_at,
                u.username as sender_username
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.product_id = ? AND m.receiver_id = ?
            ORDER BY m.created_at DESC
        `;

        const messages = db.prepare(messagesQuery).all(productId, userId);

        res.json({ 
            success: true, 
            messages 
        });

    } catch (err) {
        console.error('Error fetching product messages:', err.message);
        return res.status(500).json({ 
            success: false, 
            message: 'Error fetching messages' 
        });
    }
});

// POST /api/messages/reply - Seller replies to buyer
// Only sellers can send replies
router.post('/reply', requireAuth, (req, res) => {
    const { messageId, replyText } = req.body;
    const sellerId = req.session.userId;
    const sellerRole = req.session.role;

    // Validate input
    if (!messageId || !replyText || !replyText.trim()) {
        return res.status(400).json({ 
            success: false, 
            message: 'Message ID and reply text are required' 
        });
    }

    // Only sellers can send replies
    if (sellerRole !== 'seller') {
        return res.status(403).json({ 
            success: false, 
            message: 'Only sellers can send replies' 
        });
    }

    try {
        // Get original message with product info
        const originalMessage = db.prepare(`
            SELECT m.*, p.user_id as product_owner
            FROM messages m
            JOIN products p ON m.product_id = p.id
            WHERE m.id = ?
        `).get(messageId);

        if (!originalMessage) {
            return res.status(404).json({ 
                success: false, 
                message: 'Original message not found' 
            });
        }

        // Verify seller owns the product
        if (originalMessage.product_owner !== sellerId) {
            return res.status(403).json({ 
                success: false, 
                message: 'You can only reply to messages for your own products' 
            });
        }

        // Verify replying to the original buyer
        if (originalMessage.receiver_id !== sellerId) {
            return res.status(403).json({ 
                success: false, 
                message: 'You can only reply to messages sent to you' 
            });
        }

        // Insert reply (seller to buyer)
        const insertQuery = `
            INSERT INTO messages (product_id, sender_id, receiver_id, message)
            VALUES (?, ?, ?, ?)
        `;
        
        const result = db.prepare(insertQuery).run(
            originalMessage.product_id,
            sellerId,
            originalMessage.sender_id, // Reply goes to original sender (buyer)
            replyText.trim()
        );

        res.json({ 
            success: true, 
            message: 'Reply sent successfully',
            messageId: result.lastInsertRowid
        });

    } catch (err) {
        console.error('Error sending reply:', err.message);
        return res.status(500).json({ 
            success: false, 
            message: 'Error sending reply' 
        });
    }
});

// GET /api/messages/conversation/:productId - Get conversation between buyer and seller for a product
// Buyers can view their own conversations
router.get('/conversation/:productId', requireAuth, (req, res) => {
    const productId = req.params.productId;
    const userId = req.session.userId;
    const userRole = req.session.role;

    console.log('[CONVERSATION] Request for product:', productId, 'by user:', userId, 'role:', userRole);

    try {
        // Get all messages where user is either sender or receiver for this product
        // Filter based on user role (buyer sees non-deleted by buyer, seller sees non-deleted by seller)
        let conversationQuery;
        
        if (userRole === 'buyer') {
            conversationQuery = `
                SELECT 
                    m.id,
                    m.product_id,
                    m.sender_id,
                    m.receiver_id,
                    m.message,
                    m.created_at,
                    sender.username as sender_username,
                    sender.role as sender_role,
                    p.name as product_title
                FROM messages m
                JOIN users sender ON m.sender_id = sender.id
                JOIN products p ON m.product_id = p.id
                WHERE m.product_id = ? 
                AND (m.sender_id = ? OR m.receiver_id = ?)
                AND (m.deleted_by_buyer = 0 OR m.deleted_by_buyer IS NULL)
                ORDER BY m.created_at ASC
            `;
        } else {
            conversationQuery = `
                SELECT 
                    m.id,
                    m.product_id,
                    m.sender_id,
                    m.receiver_id,
                    m.message,
                    m.created_at,
                    sender.username as sender_username,
                    sender.role as sender_role,
                    p.name as product_title
                FROM messages m
                JOIN users sender ON m.sender_id = sender.id
                JOIN products p ON m.product_id = p.id
                WHERE m.product_id = ? 
                AND (m.sender_id = ? OR m.receiver_id = ?)
                AND (m.deleted_by_seller = 0 OR m.deleted_by_seller IS NULL)
                ORDER BY m.created_at ASC
            `;
        }

        console.log('[CONVERSATION] Executing query...');
        const messages = db.prepare(conversationQuery).all(productId, userId, userId);
        console.log('[CONVERSATION] Found', messages.length, 'messages');

        res.json({ 
            success: true, 
            messages 
        });

    } catch (err) {
        console.error('[CONVERSATION] Error:', err.message);
        console.error('[CONVERSATION] Stack:', err.stack);
        return res.status(500).json({ 
            success: false, 
            message: 'Error fetching conversation' 
        });
    }
});

// GET /api/messages/buyer/sent - Get messages sent by buyer (buyer inbox)
// Only buyers can view their sent messages and replies
router.get('/buyer/sent', requireAuth, (req, res) => {
    const userId = req.session.userId;
    const userRole = req.session.role;

    console.log('[BUYER MESSAGES] Request from userId:', userId, 'role:', userRole);

    // Only buyers can view this
    if (userRole !== 'buyer') {
        console.log('[BUYER MESSAGES] Access denied - not a buyer');
        return res.status(403).json({ 
            success: false, 
            message: 'Only buyers can view their sent messages' 
        });
    }

    try {
        // Get all conversations where buyer is involved
        // Fixed: Use subquery to get latest message per product, then join to get details
        // Fixed: Removed seller.email since users table only has username
        // Filter out messages deleted by buyer
        const conversationsQuery = `
            SELECT 
                p.id as product_id,
                p.name as product_title,
                p.category as product_category,
                p.price,
                m.last_message_time,
                seller.username as seller_username
            FROM products p
            INNER JOIN (
                SELECT 
                    product_id,
                    MAX(created_at) as last_message_time
                FROM messages
                WHERE (sender_id = ? OR receiver_id = ?)
                AND (deleted_by_buyer = 0 OR deleted_by_buyer IS NULL)
                GROUP BY product_id
            ) m ON p.id = m.product_id
            INNER JOIN users seller ON p.user_id = seller.id
            ORDER BY m.last_message_time DESC
        `;

        console.log('[BUYER MESSAGES] Executing query for userId:', userId);
        const conversations = db.prepare(conversationsQuery).all(userId, userId);
        console.log('[BUYER MESSAGES] Found', conversations.length, 'conversations');

        res.json({ 
            success: true, 
            conversations 
        });

    } catch (err) {
        console.error('[BUYER MESSAGES] Error:', err.message);
        console.error('[BUYER MESSAGES] Stack:', err.stack);
        return res.status(500).json({ 
            success: false, 
            message: 'Error fetching conversations' 
        });
    }
});

// POST /api/messages/delete/:id - Soft delete a message (only for receiver)
// Users can only delete messages they RECEIVED
router.post('/delete/:id', requireAuth, (req, res) => {
    const messageId = req.params.id;
    const userId = req.session.userId;
    const userRole = req.session.role;

    console.log('[DELETE MESSAGE] Request to delete message:', messageId, 'by user:', userId, 'role:', userRole);

    try {
        // Get message details to verify receiver
        const message = db.prepare(`
            SELECT 
                m.id,
                m.sender_id,
                m.receiver_id,
                m.product_id
            FROM messages m
            WHERE m.id = ?
        `).get(messageId);

        if (!message) {
            return res.status(404).json({ 
                success: false, 
                message: 'Message not found' 
            });
        }

        // Verify user is the receiver (not the sender)
        if (message.receiver_id !== userId) {
            console.log('[DELETE MESSAGE] Unauthorized: User is not the receiver');
            return res.status(403).json({ 
                success: false, 
                message: 'You can only delete messages you received' 
            });
        }

        // Soft delete based on user role
        let updateQuery;
        if (userRole === 'buyer') {
            updateQuery = `
                UPDATE messages 
                SET deleted_by_buyer = 1 
                WHERE id = ?
            `;
        } else if (userRole === 'seller') {
            updateQuery = `
                UPDATE messages 
                SET deleted_by_seller = 1 
                WHERE id = ?
            `;
        } else {
            return res.status(403).json({ 
                success: false, 
                message: 'Invalid user role' 
            });
        }

        db.prepare(updateQuery).run(messageId);
        console.log('[DELETE MESSAGE] Message soft-deleted successfully');

        res.json({ 
            success: true, 
            message: 'Message deleted successfully' 
        });

    } catch (err) {
        console.error('[DELETE MESSAGE] Error:', err.message);
        return res.status(500).json({ 
            success: false, 
            message: 'Error deleting message' 
        });
    }
});

module.exports = router;
