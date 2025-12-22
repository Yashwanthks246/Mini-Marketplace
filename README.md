# Mini Second-Hand Goods Marketplace

A full-stack web application for buying and selling second-hand goods. Built with Node.js, Express, SQLite, and vanilla JavaScript - perfect for BCA students learning web development!

## 🎯 Features

### Authentication
- User registration with password hashing (bcrypt)
- Secure login with session management
- Protected routes for logged-in users only
- Logout functionality

### Product Management
- Add products with details (name, category, price, condition, description, contact)
- Browse all listed products
- Search products by name
- Filter products by category
- Sort products by price (low to high, high to low)
- View your own listed products
- Delete your own products

### User Experience
- Responsive design (works on mobile, tablet, desktop)
- Clean and modern UI
- Real-time form validation
- Success/error messages
- Secure against XSS attacks

## 📁 Project Structure

```
mini-marketplace/
│
├── public/                 # Static files
│   ├── css/
│   │   └── style.css      # All styling
│   └── js/
│       └── main.js        # Frontend JavaScript
│
├── routes/                 # API routes
│   ├── auth.js            # Authentication routes
│   └── products.js        # Product CRUD routes
│
├── views/                  # HTML pages
│   ├── index.html         # Home page
│   ├── login.html         # Login page
│   ├── register.html      # Registration page
│   ├── add-product.html   # Add product page
│   └── my-products.html   # My products page
│
├── app.js                  # Main Express application
├── db.js                   # Database configuration
├── package.json            # Dependencies
└── marketplace.db          # SQLite database (auto-generated)
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js installed (v14 or higher)
- npm (comes with Node.js)
- VS Code (recommended)

### Installation Steps

1. **Navigate to the project directory**
   ```bash
   cd "c:\Users\yashw\Documents\web dev project"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to: `http://localhost:3000`

## 📝 Usage Guide

### First Time Setup

1. **Register a new account**
   - Click "Register" in the navigation
   - Fill in username, email, and password
   - Click "Register" button

2. **Login**
   - Use your credentials to log in
   - You'll be redirected to the home page

3. **Add a product**
   - Click "Sell Product" in the navigation
   - Fill in all required fields:
     - Product name
     - Category (Electronics, Furniture, Books, etc.)
     - Price
     - Condition (Brand New, Like New, Good, Fair, Poor)
     - Description (optional)
     - Contact information
   - Click "List Product"

4. **Browse products**
   - View all products on the home page
   - Use the search bar to find specific items
   - Filter by category using the dropdown
   - Sort by price (low to high or high to low)

5. **Manage your products**
   - Click "My Products" to see all your listings
   - Delete products you no longer want to sell

## 🗄️ Database Schema

### Users Table
```sql
id              INTEGER PRIMARY KEY AUTOINCREMENT
username        TEXT UNIQUE NOT NULL
email           TEXT UNIQUE NOT NULL
password        TEXT NOT NULL (hashed with bcrypt)
created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
```

### Products Table
```sql
id              INTEGER PRIMARY KEY AUTOINCREMENT
user_id         INTEGER NOT NULL (foreign key to users)
name            TEXT NOT NULL
category        TEXT NOT NULL
price           REAL NOT NULL
condition       TEXT NOT NULL
description     TEXT
contact         TEXT NOT NULL
created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
```

## 🔒 Security Features

- **Password Hashing**: All passwords are hashed using bcrypt with 10 salt rounds
- **Session Management**: Secure session-based authentication
- **Input Validation**: Both client-side and server-side validation
- **SQL Injection Prevention**: Using parameterized queries
- **XSS Protection**: HTML escaping in frontend
- **Route Protection**: Authentication middleware for protected routes

## 🛠️ Technologies Used

### Backend
- **Node.js**: JavaScript runtime
- **Express**: Web application framework
- **SQLite3**: Lightweight database
- **bcrypt**: Password hashing
- **express-session**: Session management
- **body-parser**: Parse request bodies

### Frontend
- **HTML5**: Structure
- **CSS3**: Styling with responsive design
- **JavaScript (ES6+)**: Interactivity and API calls
- **Fetch API**: HTTP requests

## 📚 API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - Login user
- `POST /logout` - Logout user
- `GET /check` - Check authentication status

### Product Routes (`/api/products`)
- `GET /` - Get all products (with optional filters)
- `GET /my` - Get logged-in user's products
- `GET /:id` - Get single product by ID
- `POST /` - Add new product (requires auth)
- `DELETE /:id` - Delete product (requires auth & ownership)

## 🎓 Learning Points for BCA Students

This project demonstrates:
1. **Full-stack development** - Frontend and backend integration
2. **RESTful API design** - Clean API structure
3. **Database operations** - CRUD with SQLite
4. **Authentication** - Session-based auth with password hashing
5. **Security best practices** - Input validation, XSS prevention
6. **Responsive design** - Mobile-first CSS
7. **Async JavaScript** - Promises and async/await
8. **MVC-like pattern** - Separation of concerns
9. **Error handling** - Both client and server-side
10. **User experience** - Loading states, messages, validation

## 🐛 Troubleshooting

### Port already in use
If port 3000 is already in use, change the PORT in `app.js`:
```javascript
const PORT = 3001; // or any other available port
```

### Database errors
Delete `marketplace.db` and restart the server to recreate the database.

### Module not found
Run `npm install` again to ensure all dependencies are installed.

## 📦 Dependencies

```json
{
  "express": "^4.18.2",
  "express-session": "^1.17.3",
  "bcrypt": "^5.1.1",
  "sqlite3": "^5.1.6",
  "body-parser": "^1.20.2"
}
```

## 🎯 Future Enhancements

Ideas to extend this project:
- Image upload for products
- User profiles with ratings
- Product categories with icons
- Favorites/wishlist
- Chat between buyers and sellers
- Email notifications
- Admin panel
- Product editing
- Advanced search filters
- Pagination for large datasets

## 👨‍💻 Author

Created as a learning project for BCA students to understand full-stack web development.

## 📄 License

This project is open source and available for educational purposes.

---

**Happy Coding! 🚀**
