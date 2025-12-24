# 🔐 Seller Contact Visibility & 💬 Messaging Features

## Overview
This document describes the implementation of two key features:
1. **Role-based Seller Phone Number Visibility** - Contact information is hidden from guests
2. **Simple Buyer-Seller Messaging System** - Buyers can send messages to sellers about products

---

## Feature 1: Role-Based Contact Visibility

### Implementation Details

#### Frontend Changes (main.js)
- **Product Cards**: Contact numbers are hidden from guests with a "🔒 Login to view contact" message
- **Product Details Modal**: Contact section only visible to logged-in users (both buyers and sellers)
- Uses global state variables `isUserLoggedIn` to determine visibility

#### CSS Styling (style.css)
```css
.product-contact-hidden {
    padding: 8px 12px;
    background: rgba(99, 102, 241, 0.1);
    border: 1px dashed var(--accent-primary);
    border-radius: 6px;
    color: var(--accent-primary);
    font-size: 0.9rem;
    font-weight: 500;
    text-align: center;
}
```

### User Experience
- **Guests**: See "🔒 Login to view contact" message on product cards and modals
- **Logged-in Buyers**: Can view seller contact information
- **Logged-in Sellers**: Can view all contact information

---

## Feature 2: Buyer-Seller Messaging System

### Database Schema

#### Messages Table (db.js)
```sql
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    sender_id INTEGER NOT NULL,
    receiver_id INTEGER NOT NULL,
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
)
```

### Backend API (routes/messages.js)

#### 1. Send Message
- **Endpoint**: `POST /api/messages`
- **Authentication**: Required (buyers only)
- **Request Body**:
  ```json
  {
    "productId": 123,
    "message": "Message text"
  }
  ```
- **Validation**:
  - User must be logged in
  - User must be a buyer (not seller)
  - Cannot send message to own products
  - Message text required

#### 2. Get Received Messages
- **Endpoint**: `GET /api/messages/received`
- **Authentication**: Required (sellers only)
- **Response**:
  ```json
  {
    "success": true,
    "messages": [
      {
        "id": 1,
        "message": "Message text",
        "sender_username": "buyer123",
        "sender_email": "buyer@example.com",
        "product_title": "Product Name",
        "created_at": "2025-01-22T10:30:00"
      }
    ]
  }
  ```

#### 3. Get Messages for Specific Product
- **Endpoint**: `GET /api/messages/product/:productId`
- **Authentication**: Required (product owner only)
- **Use Case**: View all messages for a specific product

### Frontend Implementation

#### For Buyers (Product Details Modal)
1. **Message Form**: Appears in product details modal for logged-in buyers
2. **Features**:
   - 500 character limit with live counter
   - Character count changes color when approaching limit
   - Submit button with loading state
   - Success/error message display
   - Form clears after successful send

#### For Sellers (My Products Page)
1. **Messages Section**: Added below product listings
2. **Message Display**:
   - Product name
   - Sender username and email
   - Message text
   - Relative timestamp (e.g., "5 minutes ago", "2 days ago")
3. **Empty State**: Shows friendly message when no messages exist

### JavaScript Functions

#### Sending Messages
```javascript
sendMessageToSeller(event, productId)
```
- Handles form submission
- Sends POST request to `/api/messages`
- Shows success/error status
- Clears form on success

#### Loading Messages
```javascript
loadSellerMessages()
```
- Fetches messages from `/api/messages/received`
- Renders messages list
- Shows empty state if no messages

#### Character Counter
```javascript
updateCharCount()
```
- Updates character count display
- Changes color when approaching limit
- Automatically triggered on textarea input

### CSS Styling

#### Message Form (Product Modal)
- Clean, card-based design
- Bordered textarea with focus state
- Character counter in bottom-right
- Success/error message styling

#### Message List (My Products Page)
- Card-based message items
- Hover effects with shadow
- Header with product name and timestamp
- Sender information
- Message text in highlighted box
- Mobile-responsive layout

---

## Security Features

1. **Authentication Required**: All messaging endpoints require authentication
2. **Role Validation**: 
   - Only buyers can send messages
   - Only sellers can view received messages
3. **Ownership Verification**: Users can only view messages for their own products
4. **SQL Injection Prevention**: Uses parameterized queries
5. **XSS Prevention**: All user input is escaped before display
6. **Self-Messaging Block**: Users cannot message their own products

---

## Testing Checklist

### Contact Visibility
- [ ] Guest users see "Login to view contact" on product cards
- [ ] Guest users see "Login to view contact" in product modal
- [ ] Logged-in buyers can see contact information
- [ ] Logged-in sellers can see contact information

### Messaging Flow
- [ ] Buyer can see message form in product details modal
- [ ] Buyer cannot send empty messages
- [ ] Character counter updates correctly
- [ ] Message sends successfully
- [ ] Form clears after successful send
- [ ] Success message displays
- [ ] Seller sees message in "My Products" page
- [ ] Message displays correct product, sender, and timestamp
- [ ] Seller cannot send messages (buyer-only feature)
- [ ] Cannot message own products

### Error Handling
- [ ] Appropriate error messages for authentication failures
- [ ] Error handling for network failures
- [ ] Validation error messages display correctly

---

## File Changes Summary

### New Files
1. `routes/messages.js` - Messaging API routes (218 lines)

### Modified Files
1. `db.js` - Added messages table schema
2. `app.js` - Registered message routes
3. `public/js/main.js` - Added messaging functions and UI logic
4. `public/css/style.css` - Added message styling (~180 lines)
5. `views/my-products.html` - Added messages section

---

## Usage Instructions

### For Buyers
1. Browse products on the home page
2. Click "View Details" on any product
3. Login if not already logged in
4. View seller contact information
5. Scroll down to see the message form
6. Type your message (max 500 characters)
7. Click "Send Message"
8. See confirmation message

### For Sellers
1. Go to "My Products" page
2. Scroll down to "Messages from Buyers" section
3. View all messages received about your products
4. See buyer contact information (username and email)
5. Contact buyers directly using their email

---

## Future Enhancements (Optional)

1. **Reply System**: Allow sellers to reply directly through the platform
2. **Message Notifications**: Email notifications for new messages
3. **Message Read Status**: Track which messages have been read
4. **Message Search**: Filter messages by product or buyer
5. **Archive Messages**: Mark messages as resolved or archived
6. **Real-time Updates**: WebSocket integration for instant messaging
7. **Message Thread**: Group messages by conversation
8. **Attachment Support**: Allow images in messages

---

## Technical Stack

- **Backend**: Node.js + Express
- **Database**: SQLite (sql.js)
- **Authentication**: Session-based
- **Frontend**: Vanilla JavaScript
- **Styling**: CSS3 with CSS Variables (dark mode support)

---

## Support

For issues or questions, please check:
1. Server logs in terminal
2. Browser console for JavaScript errors
3. Network tab for API request/response details
4. Database integrity using SQLite browser

---

*Last Updated: January 2025*
*Version: 1.0.0*
