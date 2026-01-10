# 🛒 Mini Second-Hand Goods Marketplace

A modern, full-stack web application designed for buying and selling second-hand goods within a community. Built with Node.js, Express, and SQLite, this platform enables secure transactions between buyers and sellers with role-based access control, real-time messaging, and a responsive UI.

![Project Status](https://img.shields.io/badge/status-active-success)
![Node.js](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## 📖 About

This project was developed as a **BCA (Bachelor of Computer Applications) mini project** to demonstrate full-stack web development capabilities. The Mini Second-Hand Goods Marketplace addresses the growing need for sustainable shopping by providing a dedicated platform for students and community members to buy and sell used items efficiently.

### Purpose
- Enable easy listing and discovery of second-hand products
- Facilitate direct communication between buyers and sellers
- Promote sustainable consumption within communities
- Provide a learning platform for web development concepts

### Key Learning Outcomes
- Full-stack JavaScript development (Node.js + Express.js)
- RESTful API design and implementation
- Database design and SQL operations
- User authentication and session management
- Responsive web design principles
- Real-time messaging system implementation

---

## ✨ Features

### 🔐 User Authentication & Roles
- Secure user registration and login with bcrypt password hashing
- Role-based access control (Buyer/Seller)
- Session management for persistent login
- Password strength validation

### 📦 Product Management
- **Sellers can:**
  - Add new products with images, descriptions, and pricing
  - Edit and manage their listings
  - Mark products as active/inactive
  - View received inquiries and messages
  - Delete products

- **Buyers can:**
  - Browse all available products
  - Search and filter by category
  - Sort by price or date
  - View detailed product information
  - Contact sellers through messaging system

### 💬 Messaging System
- Secure buyer-seller communication
- Message threads organized by product
- Reply functionality for sellers
- Message deletion capabilities
- Contact information privacy protection

### 🎨 User Interface
- Modern, card-based design
- Fully responsive layout (mobile, tablet, desktop)
- Dark/Light mode toggle
- Smooth animations and transitions
- Intuitive navigation
- Product freshness indicators (New/Active/Old)

### 🔍 Advanced Features
- Smart search functionality
- Category-based filtering
- Price sorting (ascending/descending)
- Product status management
- Image upload and preview
- Safety tips for buyers

---

## 🛠️ Tech Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Custom styling with CSS Variables, Flexbox, Grid
- **JavaScript (ES6+)** - DOM manipulation, Fetch API, async/await

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **express-session** - Session middleware
- **bcryptjs** - Password hashing
- **multer** - File upload handling
- **body-parser** - Request body parsing

### Database
- **SQLite** - Lightweight relational database
- **sql.js** - In-browser SQLite implementation

### Deployment
- **Render** - Cloud hosting platform

---

## 📱 Application Pages

1. **Home Page** (`/`)
   - Hero section with call-to-action
   - Product grid with search and filters
   - Latest product listings

2. **Login Page** (`/login`)
   - User authentication
   - Remember session

3. **Register Page** (`/register`)
   - New user signup
   - Role selection (Buyer/Seller)
   - Password validation

4. **Add Product** (`/add-product`) - *Seller only*
   - Product form with image upload
   - Category selection
   - Price and description input

5. **My Products** (`/my-products`) - *Seller only*
   - View all seller's listings
   - Product status management
   - Received messages/inquiries
   - Quick actions (Edit/Delete)

6. **My Messages** (`/my-messages`) - *Buyer only*
   - Conversation threads with sellers
   - View product details in context
   - Send and receive messages

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)
- Git

### Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/Yashwanthks246/Mini-Marketplace.git
   cd Mini-Marketplace
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```
   Or use nodemon for auto-restart:
   ```bash
   npm run dev
   ```

4. **Open your browser**
   ```
   http://localhost:3000
   ```

### Environment Configuration (Optional)

Create a `.env` file in the root directory:
```env
PORT=3000
NODE_ENV=development
SESSION_SECRET=your-secret-key-here
```

---

## 📊 Database Schema

The application uses SQLite with the following tables:

### **users**
| Column   | Type    | Description                    |
|----------|---------|--------------------------------|
| id       | INTEGER | Primary key (auto-increment)   |
| username | TEXT    | Unique username                |
| password | TEXT    | Hashed password (bcrypt)       |
| role     | TEXT    | User role (buyer/seller)       |
| created_at | TEXT  | Registration timestamp         |

### **products**
| Column      | Type    | Description                     |
|-------------|---------|---------------------------------|
| id          | INTEGER | Primary key (auto-increment)    |
| seller_id   | INTEGER | Foreign key to users            |
| title       | TEXT    | Product title                   |
| description | TEXT    | Product description             |
| price       | REAL    | Product price                   |
| category    | TEXT    | Product category                |
| condition   | TEXT    | Product condition               |
| image       | TEXT    | Image filename/path             |
| contact     | TEXT    | Seller contact information      |
| status      | TEXT    | active/inactive                 |
| created_at  | TEXT    | Listing timestamp               |

### **messages**
| Column     | Type    | Description                      |
|------------|---------|----------------------------------|
| id         | INTEGER | Primary key (auto-increment)     |
| product_id | INTEGER | Foreign key to products          |
| sender_id  | INTEGER | Foreign key to users (sender)    |
| receiver_id| INTEGER | Foreign key to users (receiver)  |
| message    | TEXT    | Message content                  |
| created_at | TEXT    | Message timestamp                |

---

## 🌐 Deployment

### Deploy to Render

This project is configured for easy deployment on Render using the included `render.yaml` file.

1. **Push your code to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Create a new Web Service on Render**
   - Go to [render.com](https://render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Render will auto-detect the configuration

3. **Configure Environment Variables**
   - `NODE_ENV`: `production`
   - `SESSION_SECRET`: (generate a secure random string)

4. **Deploy**
   - Render will automatically build and deploy
   - Your app will be live at `https://your-app-name.onrender.com`

### Deployment Configuration (`render.yaml`)
```yaml
services:
  - type: web
    name: mini-marketplace
    env: node
    buildCommand: npm install
    startCommand: npm start
```

---

## 📸 Screenshots

### Home Page
- Browse all available products
- Search and filter functionality
- Responsive grid layout

### Product Details Modal
- Full product information
- Seller contact (for authenticated users)
- Direct messaging option

### Seller Dashboard
- Manage all listings
- View received inquiries
- Quick product status toggle

### Messaging System
- Organized conversation threads
- Real-time communication
- Product context in messages

---

## 🔐 Security Features

- Password hashing using bcrypt
- Session-based authentication
- Role-based access control
- SQL injection prevention
- XSS protection
- Secure file upload handling
- Input validation and sanitization

---

## 🎯 Future Enhancements

- [ ] Add product rating and review system
- [ ] Implement real-time notifications (Socket.io)
- [ ] Add favorites/wishlist functionality
- [ ] Integrate payment gateway for transactions
- [ ] Add advanced search with multiple filters
- [ ] Implement user profile pages with transaction history
- [ ] Add image gallery for multiple product photos
- [ ] Email verification for new users
- [ ] Password reset functionality
- [ ] Admin dashboard for platform management
- [ ] Mobile app version (React Native)
- [ ] Product recommendation system
- [ ] Map integration for location-based search

---

## 🤝 Contributing

This is an academic project, but contributions, issues, and feature requests are welcome!

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 👨‍💻 Author

**Yashwanth K S**
- GitHub: [@Yashwanthks246](https://github.com/Yashwanthks246)
- Project: [Mini-Marketplace](https://github.com/Yashwanthks246/Mini-Marketplace)

---

## 📝 Academic Note

This project was developed as part of the BCA curriculum to demonstrate:
- Understanding of full-stack web development
- Practical application of database management
- Implementation of user authentication systems
- Responsive web design principles
- Software engineering best practices

**Course**: Bachelor of Computer Applications (BCA)  
**Project Type**: Mini Project  
**Academic Year**: 2025-2026

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 🙏 Acknowledgments

- Font: [Inter](https://fonts.google.com/specimen/Inter) from Google Fonts
- Icons: Emoji characters for clean UI
- Inspiration: Modern marketplace platforms
- Learning Resources: MDN Web Docs, Node.js Documentation

---

## 📞 Support

If you have any questions or need help with setup, please open an issue in the GitHub repository.

**Happy Coding! 🚀**