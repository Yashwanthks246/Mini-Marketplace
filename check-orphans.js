// Script to check for orphan products in the database
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

(async () => {
    const SQL = await initSqlJs();
    const dbPath = path.join(__dirname, 'marketplace.db');
    const buffer = fs.readFileSync(dbPath);
    const db = new SQL.Database(buffer);
    
    console.log('=== ORPHAN PRODUCT CHECK ===\n');
    
    // Check for orphan products
    const orphanQuery = `
        SELECT p.id, p.name, p.category, p.price, p.user_id, p.status 
        FROM products p 
        WHERE p.user_id NOT IN (SELECT id FROM users)
    `;
    
    const orphans = db.exec(orphanQuery);
    
    if (orphans.length > 0 && orphans[0].values.length > 0) {
        console.log('Found orphan products:');
        orphans[0].values.forEach(row => {
            console.log(`  ID: ${row[0]}, Name: ${row[1]}, Category: ${row[2]}, Price: ₹${row[3]}, User_ID: ${row[4]}, Status: ${row[5]}`);
        });
        console.log('\n⚠️  These products need to be removed!');
    } else {
        console.log('✓ No orphan products found.');
    }
    
    console.log('\n=== ALL PRODUCTS WITH SELLER INFO ===\n');
    
    // Show all products with their seller information
    const allProductsQuery = `
        SELECT p.id, p.name, p.user_id, u.username 
        FROM products p 
        LEFT JOIN users u ON p.user_id = u.id
    `;
    
    const allProducts = db.exec(allProductsQuery);
    
    if (allProducts.length > 0 && allProducts[0].values.length > 0) {
        allProducts[0].values.forEach(row => {
            const sellerInfo = row[3] ? `Username: ${row[3]}` : 'NULL (ORPHAN!)';
            console.log(`  Product ID: ${row[0]}, Name: ${row[1]}, User_ID: ${row[2]}, ${sellerInfo}`);
        });
    } else {
        console.log('No products in database.');
    }
    
    console.log('\n=== ALL USERS ===\n');
    
    // Show all users
    const usersQuery = `SELECT id, username, role FROM users`;
    const users = db.exec(usersQuery);
    
    if (users.length > 0 && users[0].values.length > 0) {
        users[0].values.forEach(row => {
            console.log(`  User ID: ${row[0]}, Username: ${row[1]}, Role: ${row[2]}`);
        });
    } else {
        console.log('No users in database.');
    }
})();
