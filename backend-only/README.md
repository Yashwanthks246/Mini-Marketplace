# Mini Marketplace - Backend Code

This folder contains all the backend code (Node.js/Express server) for the Mini Marketplace project.

## 📁 File Structure

```
backend-only/
├── README.md (this file)
├── app.js              # Main Express application
├── db.js               # Database initialization & schema
├── package.json        # Dependencies & scripts
├── check-orphans.js    # Utility to clean orphan products
└── routes/
    ├── auth.js         # Authentication routes
    ├── products.js     # Product CRUD routes
    └── messages.js     # Messaging system routes
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Server
```bash
node app.js
```

Server will start on **http://localhost:3000**

## 📦 Dependencies

```json
{
  "express": "^4.18.2",           // Web framework
  "express-session": "^1.17.3",   // Session management
  "bcrypt": "^5.1.1",             // Password hashing
  "multer": "^1.4.5-lts.1",       // File upload handling
  "sql.js": "^1.10.3"             // SQLite database
}
```

## 🗄️ Database (SQLite)

Auto-generated as `marketplace.db` on first run.

### Tables:
1. **users** - User accounts (buyer/seller)
2. **products** - Product listings
3. **messages** - Buyer-seller messaging with soft delete

## 🛣️ API Routes

### Authentication (`routes/auth.js`)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/check` - Check authentication status

### Products (`routes/products.js`)
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product details
- `POST /api/products` - Create new product (seller only)
- `PUT /api/products/:id` - Update product (seller only)
- `DELETE /api/products/:id` - Delete product (seller only)

### Messages (`routes/messages.js`)
- `POST /api/messages/send` - Send message (buyer to seller)
- `GET /api/messages/received` - Get received messages (seller)
- `GET /api/messages/buyer/sent` - Get buyer conversations
- `GET /api/messages/conversation/:productId` - Get conversation thread
- `POST /api/messages/reply` - Reply to message (seller)
- `POST /api/messages/delete/:id` - Soft delete message

## 🔒 Security Features

- **Passwords**: Hashed with bcrypt (10 rounds)
- **Sessions**: Secure session-based authentication
- **SQL Injection**: Prevented with prepared statements
- **Access Control**: Role-based route protection
- **Input Validation**: Sanitized user inputs

## 📝 Key Files Explained

### app.js
Main Express server setup:
- Middleware configuration
- Session management
- Route mounting
- Static file serving
- Error handling

### db.js
Database initialization:
- Creates SQLite database
- Defines table schemas
- Exports database instance
- Handles migrations (soft delete columns)

### routes/auth.js
Authentication logic:
- User registration with password hashing
- Login with bcrypt verification
- Session management
- Role-based access (buyer/seller)

### routes/products.js
Product management:
- CRUD operations
- Image upload with multer
- Seller ownership verification
- Orphan product cleanup

### routes/messages.js
Messaging system:
- Product-based conversations
- Soft delete (deleted_by_buyer, deleted_by_seller)
- Role-aware message filtering
- Reply functionality

### check-orphans.js
Utility script to find and clean products without sellers.

## 🔧 Configuration

### Port
Default: `3000` (change in app.js)

### Session Secret
⚠️ **Change in production!**
Located in `app.js`:
```javascript
secret: 'your-secret-key-here'
```

### Upload Directory
Images stored in: `public/uploads/`
Max size: 5MB
Allowed types: JPG, JPEG, PNG, GIF

## 🗃️ Database Schema

### users
```sql
id INTEGER PRIMARY KEY
username TEXT UNIQUE
password TEXT (hashed)
role TEXT (buyer/seller)
created_at DATETIME
```

### products
```sql
id INTEGER PRIMARY KEY
seller_id INTEGER (FK to users)
name TEXT
category TEXT
price REAL
description TEXT
image_filename TEXT
created_at DATETIME
```

### messages
```sql
id INTEGER PRIMARY KEY
product_id INTEGER (FK to products)
sender_id INTEGER (FK to users)
receiver_id INTEGER (FK to users)
message TEXT
created_at DATETIME
deleted_by_buyer INTEGER (0/1)
deleted_by_seller INTEGER (0/1)
```

## 🔐 Middleware

### requireAuth
Checks if user is logged in:
```javascript
if (!req.session.userId) {
    return res.status(401).json({ message: 'Unauthorized' });
}
```

### requireSeller
Checks if user is a seller:
```javascript
if (req.session.role !== 'seller') {
    return res.status(403).json({ message: 'Forbidden' });
}
```

## 📤 File Upload

Uses **multer** for handling multipart/form-data:
- Storage: `public/uploads/`
- Filename: Timestamp + original name
- Size limit: 5MB
- File filter: Images only

## 🧪 Testing Endpoints

### Using curl:

**Register:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"pass123","role":"buyer"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"pass123"}' \
  -c cookies.txt
```

**Get Products:**
```bash
curl http://localhost:3000/api/products
```

## 🚀 Deployment

### Render.com (Recommended)
1. Push code to GitHub
2. Connect Render to your repo
3. Set build command: `npm install`
4. Set start command: `node app.js`

### Railway.app
Auto-detects Node.js and deploys automatically.

### ⚠️ Not Vercel
Vercel doesn't support SQLite (serverless limitation).

## 🐛 Common Issues

### Database locked
- Only one process can write at a time
- Close other connections

### Port already in use
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <pid> /F

# Linux/Mac
lsof -ti:3000 | xargs kill
```

### Session not persisting
- Check cookie settings in app.js
- Ensure session secret is set

## 📚 Additional Scripts

### Check for orphan products
```bash
node check-orphans.js
```

## 🔄 Future Improvements

- [ ] Add input validation library (Joi/express-validator)
- [ ] Implement rate limiting
- [ ] Add email notifications
- [ ] Migrate to PostgreSQL for production
- [ ] Add WebSocket for real-time messaging
- [ ] Implement refresh tokens
- [ ] Add API documentation (Swagger)

## 📄 License

MIT License - Free to use for learning or commercial projects.

## 🤝 Integration with Frontend

This backend expects frontend files in:
- HTML: `views/` folder
- Static assets: `public/` folder

Or use as standalone REST API with any frontend framework (React, Vue, Angular).

## 📞 API Response Format

### Success:
```json
{
  "success": true,
  "data": { ... }
}
```

### Error:
```json
{
  "success": false,
  "message": "Error description"
}
```

---

**Ready to run!** Just `npm install` and `node app.js` 🚀
