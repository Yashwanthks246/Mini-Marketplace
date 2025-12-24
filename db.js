// Database configuration and initialization
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'marketplace.db');

let db;

// Initialize database
async function initDatabase() {
    const SQL = await initSqlJs();
    
    // Load existing database or create new one
    if (fs.existsSync(dbPath)) {
        const buffer = fs.readFileSync(dbPath);
        db = new SQL.Database(buffer);
        console.log('Connected to existing SQLite database');
    } else {
        db = new SQL.Database();
        console.log('Created new SQLite database');
    }

    // Create users table (username and password only)
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'buyer',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    console.log('Users table ready');

    // Create products table
    db.run(`
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            condition TEXT NOT NULL,
            description TEXT,
            contact TEXT NOT NULL,
            image TEXT,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);
    console.log('Products table ready');

    // Create messages table for buyer-seller communication
    db.run(`
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id INTEGER NOT NULL,
            sender_id INTEGER NOT NULL,
            receiver_id INTEGER NOT NULL,
            message TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            deleted_by_buyer INTEGER DEFAULT 0,
            deleted_by_seller INTEGER DEFAULT 0,
            FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
            FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);
    
    // Add soft delete columns if they don't exist (for existing databases)
    try {
        db.run(`ALTER TABLE messages ADD COLUMN deleted_by_buyer INTEGER DEFAULT 0`);
    } catch (e) {
        // Column already exists
    }
    try {
        db.run(`ALTER TABLE messages ADD COLUMN deleted_by_seller INTEGER DEFAULT 0`);
    } catch (e) {
        // Column already exists
    }
    
    console.log('Messages table ready');

    // Migration: Add image column if it doesn't exist (for existing databases)
    try {
        const tableInfo = db.exec("PRAGMA table_info(products)");
        const hasImageColumn = tableInfo[0]?.values.some(row => row[1] === 'image');
        
        if (!hasImageColumn) {
            db.run("ALTER TABLE products ADD COLUMN image TEXT");
            console.log('Added image column to products table');
            saveDatabase();
        }
    } catch (err) {
        console.log('Image column migration check:', err.message);
    }

    // Migration: Add status column if it doesn't exist (for existing databases)
    try {
        const tableInfo = db.exec("PRAGMA table_info(products)");
        const hasStatusColumn = tableInfo[0]?.values.some(row => row[1] === 'status');
        
        if (!hasStatusColumn) {
            db.run("ALTER TABLE products ADD COLUMN status TEXT DEFAULT 'active'");
            console.log('Added status column to products table');
            saveDatabase();
        }
    } catch (err) {
        console.log('Status column migration check:', err.message);
    }

    // Migration: Add role column to users if it doesn't exist (for existing databases)
    try {
        const tableInfo = db.exec("PRAGMA table_info(users)");
        const hasRoleColumn = tableInfo[0]?.values.some(row => row[1] === 'role');
        
        if (!hasRoleColumn) {
            db.run("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'buyer'");
            console.log('Added role column to users table');
            saveDatabase();
        }
    } catch (err) {
        console.log('Role column migration check:', err.message);
    }

    // Migration: Remove email column from users table (SQLite doesn't support DROP COLUMN)
    // Solution: Recreate table without email column
    try {
        const tableInfo = db.exec("PRAGMA table_info(users)");
        const hasEmailColumn = tableInfo[0]?.values.some(row => row[1] === 'email');
        
        if (hasEmailColumn) {
            console.log('Migrating users table to remove email column...');
            
            // Create new table without email
            db.run(`
                CREATE TABLE users_new (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    username TEXT UNIQUE NOT NULL,
                    password TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'buyer',
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);
            
            // Copy data from old table (only username, password, role, created_at)
            db.run(`
                INSERT INTO users_new (id, username, password, role, created_at)
                SELECT id, username, password, 
                       COALESCE(role, 'buyer') as role,
                       created_at 
                FROM users
            `);
            
            // Drop old table
            db.run("DROP TABLE users");
            
            // Rename new table to users
            db.run("ALTER TABLE users_new RENAME TO users");
            
            console.log('Successfully removed email column from users table');
            saveDatabase();
        }
    } catch (err) {
        console.log('Email column migration check:', err.message);
    }

    // Cleanup: Remove orphan products (products whose sellers no longer exist)
    // This ensures data integrity and prevents products from deleted/unknown sellers from appearing
    try {
        console.log('Checking for orphan products...');
        
        // Get count of orphan products before cleanup (seller doesn't exist)
        const orphanCheck = db.exec(`
            SELECT COUNT(*) as count 
            FROM products 
            WHERE user_id NOT IN (SELECT id FROM users)
        `);
        const orphanCount = orphanCheck[0]?.values[0][0] || 0;
        
        if (orphanCount > 0) {
            console.log(`Found ${orphanCount} orphan product(s) with non-existent sellers. Removing...`);
            
            // Delete products where seller (user_id) doesn't exist in users table
            db.run(`
                DELETE FROM products 
                WHERE user_id NOT IN (SELECT id FROM users)
            `);
            
            console.log(`Successfully removed ${orphanCount} orphan product(s)`);
            saveDatabase();
        }
        
        // ADDITIONAL CHECK: Remove products from BUYER accounts
        // Only SELLERS should have products, buyers should not
        const buyerProductsCheck = db.exec(`
            SELECT COUNT(*) as count 
            FROM products p
            JOIN users u ON p.user_id = u.id
            WHERE u.role != 'seller'
        `);
        const buyerProductsCount = buyerProductsCheck[0]?.values[0][0] || 0;
        
        if (buyerProductsCount > 0) {
            console.log(`Found ${buyerProductsCount} product(s) from non-seller accounts. Removing...`);
            
            // Delete products where user is not a seller
            db.run(`
                DELETE FROM products 
                WHERE user_id IN (
                    SELECT id FROM users WHERE role != 'seller'
                )
            `);
            
            console.log(`Successfully removed ${buyerProductsCount} product(s) from non-seller accounts`);
            saveDatabase();
        }
        
        if (orphanCount === 0 && buyerProductsCount === 0) {
            console.log('No orphan products found. Database is clean.');
        }
    } catch (err) {
        console.log('Orphan product cleanup check:', err.message);
    }

    // Save database to file
    saveDatabase();
}

// Save database to file
function saveDatabase() {
    if (db) {
        const data = db.export();
        const buffer = Buffer.from(data);
        fs.writeFileSync(dbPath, buffer);
    }
}

// Database wrapper functions
const database = {
    prepare: (query) => ({
        run: (...params) => {
            const result = db.run(query, params);
            saveDatabase();
            return {
                lastInsertRowid: db.exec('SELECT last_insert_rowid() as id')[0]?.values[0][0]
            };
        },
        get: (...params) => {
            const result = db.exec(query, params);
            if (result.length === 0) return null;
            const columns = result[0].columns;
            const values = result[0].values[0];
            if (!values) return null;
            const row = {};
            columns.forEach((col, index) => {
                row[col] = values[index];
            });
            return row;
        },
        all: (...params) => {
            const result = db.exec(query, params);
            if (result.length === 0) return [];
            const columns = result[0].columns;
            const values = result[0].values;
            return values.map(row => {
                const obj = {};
                columns.forEach((col, index) => {
                    obj[col] = row[index];
                });
                return obj;
            });
        }
    }),
    exec: (sql) => {
        db.exec(sql);
        saveDatabase();
    }
};

// Export initialization promise and database
module.exports = { initDatabase, database };
