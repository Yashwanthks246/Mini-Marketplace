# Mini Marketplace - Frontend Code

This folder contains all the frontend code (HTML, CSS, JavaScript) for the Mini Marketplace project.

## 📁 File Structure

```
frontend-only/
├── README.md (this file)
├── index.html           # Homepage/Product catalog
├── login.html          # Login page
├── register.html       # Registration page
├── add-product.html    # Add/Edit product page
├── my-products.html    # Seller's products management
├── my-messages.html    # Messaging interface (buyer & seller)
├── css/
│   └── style.css       # Complete stylesheet (2300+ lines)
└── js/
    └── main.js         # All JavaScript functionality (1600+ lines)
```

## 🎨 Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with CSS variables, flexbox, grid
- **Vanilla JavaScript**: No frameworks, pure ES6+
- **Responsive Design**: Mobile-first approach
- **Dark/Light Theme**: Built-in theme switcher

## ✨ Features Included

### CSS (style.css)
- CSS Variables for theming
- Responsive layouts (mobile, tablet, desktop)
- Dark/Light theme support
- Animations and transitions
- Product cards, forms, modals
- Message interface styling
- Navigation bar
- Authentication pages

### JavaScript (main.js)
- Theme management
- Authentication (login/register/logout)
- Product CRUD operations
- Messaging system
- File upload preview
- Form validation
- Dynamic UI updates
- Modal dialogs
- API integration (fetch)

### HTML Pages
1. **index.html**: Product browsing with category filters
2. **login.html**: User authentication
3. **register.html**: User registration with role selection
4. **add-product.html**: Product creation/editing form
5. **my-products.html**: Seller's product management
6. **my-messages.html**: Complete messaging interface

## 🔗 API Endpoints Used

The frontend connects to these backend endpoints:

### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/check`

### Products
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`

### Messages
- `POST /api/messages/send`
- `GET /api/messages/received`
- `GET /api/messages/buyer/sent`
- `GET /api/messages/conversation/:productId`
- `POST /api/messages/reply`
- `POST /api/messages/delete/:id`

## 🚀 How to Use This Code

### Option 1: With Backend (Full Project)
Copy these files back into the main project structure:
- HTML files → `views/`
- CSS file → `public/css/`
- JS file → `public/js/`

### Option 2: Static Preview (HTML Only)
You can open the HTML files directly in a browser to see the UI design, but features requiring backend (login, products, messages) won't work.

### Option 3: Integrate with Custom Backend
Use these frontend files with your own backend by:
1. Update API endpoints in `main.js`
2. Match the expected JSON response formats
3. Implement the same route structure

## 📋 Key Functions in main.js

### Theme Management
- `toggleTheme()` - Switch between dark/light mode
- `loadTheme()` - Load saved theme preference

### Authentication
- `checkAuthStatus()` - Verify user login status
- `handleLogin()` - Process login
- `handleRegister()` - Process registration
- `handleLogout()` - User logout

### Products
- `loadProducts()` - Fetch and display products
- `showProductDetails()` - Show product modal
- `handleProductSubmit()` - Create/update product
- `deleteProduct()` - Remove product

### Messaging
- `loadMessages()` - Load seller inbox
- `loadBuyerConversations()` - Load buyer conversations
- `sendMessage()` - Send new message
- `sendReply()` - Reply to message
- `deleteMessage()` - Soft delete message

## 🎨 CSS Classes Reference

### Layout
- `.container` - Main content wrapper
- `.product-grid` - Product card grid
- `.message-item` - Message card

### Components
- `.btn`, `.btn-primary`, `.btn-secondary` - Buttons
- `.form-group` - Form input groups
- `.modal-overlay` - Modal background
- `.product-card` - Product display card
- `.nav-bar` - Navigation header

### Theme
- `.dark-theme` - Dark mode styles
- CSS variables: `--bg-primary`, `--text-primary`, etc.

## 💡 Customization Tips

1. **Colors**: Edit CSS variables at the top of `style.css`
2. **API URLs**: Update fetch calls in `main.js`
3. **Features**: Add/remove features by modifying JavaScript functions
4. **Styling**: All styles are in `style.css` - easy to customize

## 📱 Responsive Breakpoints

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## 🔧 Dependencies

**None!** Pure vanilla JavaScript, no libraries required.

## 📄 License

Feel free to use this code for learning or personal projects.

---

**Note**: This is frontend-only code. For full functionality, you need the backend (Node.js/Express server with SQLite database).

Backend files needed:
- `app.js` - Express server
- `db.js` - Database setup
- `routes/` - API routes
- `package.json` - Dependencies
