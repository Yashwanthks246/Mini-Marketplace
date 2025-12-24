# 🧪 Testing Guide - Contact Visibility & Messaging Features

## Quick Test Scenarios

### Scenario 1: Guest User (Not Logged In)

#### Expected Behavior
1. Visit homepage: http://localhost:3000
2. Product cards should show: **"🔒 Login to view contact"** instead of phone number
3. Click "View Details" on any product
4. Should be **redirected to login page** with alert: "Please login to view product details"

**Status**: ✅ Pass / ❌ Fail

---

### Scenario 2: Logged-in Buyer

#### Test 2A: View Contact Information
1. Login as a buyer
2. Visit homepage
3. Product cards should show: **Phone number visible** (e.g., "📞 1234567890")
4. Click "View Details" on any product
5. Modal should show: **Full contact information**

**Status**: ✅ Pass / ❌ Fail

#### Test 2B: Send Message to Seller
1. From product details modal, scroll down
2. Find section: **"💬 Send Message to Seller"**
3. Type a message (e.g., "Is this item still available?")
4. Character counter should show: **"X/500 characters"**
5. Click "Send Message"
6. Should see: **"✅ Message sent successfully!"**
7. Form should **clear automatically**

**Status**: ✅ Pass / ❌ Fail

#### Test 2C: Character Limit
1. Type more than 450 characters in message form
2. Character counter should turn **red**
3. Try to type more than 500 characters
4. Should be **prevented** (maxlength attribute)

**Status**: ✅ Pass / ❌ Fail

---

### Scenario 3: Logged-in Seller

#### Test 3A: View Own Products
1. Login as a seller
2. Go to "My Products" page
3. Should see list of **your listed products**

**Status**: ✅ Pass / ❌ Fail

#### Test 3B: View Received Messages
1. Scroll down to **"💬 Messages from Buyers"** section
2. Should see messages with:
   - 📦 Product name
   - 👤 Buyer username and email
   - 🕒 Timestamp (e.g., "5 minutes ago")
   - Message text

**Status**: ✅ Pass / ❌ Fail

#### Test 3C: Empty Messages State
1. If no messages received yet:
2. Should see: **"📭 No messages yet..."** with helpful text

**Status**: ✅ Pass / ❌ Fail

#### Test 3D: Cannot Send Messages
1. Click "View Details" on any product (seller cannot access)
2. Should see: **Alert "Product details are only available for buyers"**
3. Should **NOT see message form** (buyers only)

**Status**: ✅ Pass / ❌ Fail

---

## Test Data Setup

### Create Test Users

#### Buyer Account
```
Email: buyer@test.com
Password: buyer123
Role: Buyer
```

#### Seller Account
```
Email: seller@test.com
Password: seller123
Role: Seller
```

### Create Test Product (as Seller)
1. Login as seller@test.com
2. Click "Sell Product"
3. Fill in:
   - Title: "Test Laptop"
   - Price: 500
   - Category: Electronics
   - Condition: Good
   - Description: "Testing messaging system"
   - Contact: 1234567890
4. Submit

---

## Complete Test Flow

### Step 1: Test as Guest
```
1. Open http://localhost:3000 (logout if needed)
2. ✅ Verify contact is hidden on product cards
3. ✅ Click "View Details" → Should redirect to login
```

### Step 2: Test as Buyer
```
1. Login with buyer@test.com / buyer123
2. ✅ Verify contact is visible on product cards
3. ✅ Open product details modal
4. ✅ Verify contact section is visible
5. ✅ Find message form at bottom
6. ✅ Type message: "Hi, is this available?"
7. ✅ Watch character counter update
8. ✅ Click "Send Message"
9. ✅ Verify success message appears
10. ✅ Verify form clears
```

### Step 3: Test as Seller
```
1. Logout buyer, login with seller@test.com / seller123
2. ✅ Go to "My Products" page
3. ✅ Scroll to "Messages from Buyers"
4. ✅ Verify message from buyer appears
5. ✅ Check product name is correct
6. ✅ Check buyer username/email is visible
7. ✅ Check message text is correct
8. ✅ Check timestamp is relative (e.g., "Just now")
```

### Step 4: Test Security
```
1. As seller, try to click "View Details" on a product
2. ✅ Should be blocked with alert
3. ✅ Message form should NOT appear for sellers
4. Try to send message to own product (if somehow accessed)
5. ✅ Should be prevented by backend validation
```

---

## API Testing (Optional - Using Browser Console or Postman)

### Test 1: Send Message (as Buyer)
```javascript
fetch('http://localhost:3000/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
        productId: 1,
        message: 'Test message'
    })
})
.then(r => r.json())
.then(console.log)
```

**Expected Response**:
```json
{
    "success": true,
    "messageId": 1
}
```

### Test 2: Get Received Messages (as Seller)
```javascript
fetch('http://localhost:3000/api/messages/received', {
    credentials: 'include'
})
.then(r => r.json())
.then(console.log)
```

**Expected Response**:
```json
{
    "success": true,
    "messages": [...]
}
```

---

## Common Issues & Solutions

### Issue 1: Contact Still Visible to Guests
**Cause**: JavaScript not loading properly or caching issue  
**Solution**: 
- Hard refresh (Ctrl + Shift + R)
- Check browser console for errors
- Verify `isUserLoggedIn` is set correctly

### Issue 2: Message Form Not Showing
**Cause**: User is not logged in as buyer  
**Solution**:
- Verify login status
- Check role in session (should be 'buyer')
- Check browser console for authentication errors

### Issue 3: Messages Not Appearing for Seller
**Cause**: Messages table not created or API error  
**Solution**:
- Check server logs for "Messages table ready"
- Verify database has messages table
- Check browser console Network tab for API errors

### Issue 4: Character Counter Not Working
**Cause**: Event listener not attached  
**Solution**:
- Check browser console for JavaScript errors
- Verify `updateCharCount()` function exists
- Check textarea has correct ID: `messageText`

---

## Browser Console Commands (for Debugging)

### Check Authentication State
```javascript
console.log('Logged in:', isUserLoggedIn);
console.log('Role:', currentUserRole);
```

### Manually Trigger Message Load
```javascript
loadSellerMessages();
```

### Check for Errors
```javascript
// Open browser console and look for red error messages
// Common errors:
// - 401 Unauthorized (not logged in)
// - 403 Forbidden (wrong role)
// - 404 Not Found (wrong endpoint)
// - 500 Server Error (backend issue)
```

---

## Test Checklist Summary

- [ ] Guest: Contact hidden on cards
- [ ] Guest: Contact hidden in modal
- [ ] Guest: Redirected when clicking "View Details"
- [ ] Buyer: Contact visible on cards
- [ ] Buyer: Contact visible in modal
- [ ] Buyer: Message form appears in modal
- [ ] Buyer: Character counter works
- [ ] Buyer: Can send message successfully
- [ ] Buyer: Form clears after send
- [ ] Buyer: Success message displays
- [ ] Seller: Can view messages on "My Products"
- [ ] Seller: Messages show correct info
- [ ] Seller: Timestamps are relative
- [ ] Seller: Cannot access product details modal
- [ ] Seller: Cannot send messages
- [ ] Security: Cannot message own products
- [ ] Security: Authentication required for all operations

---

## Performance Testing

### Test Load Time
1. Open browser DevTools → Network tab
2. Refresh homepage
3. Check:
   - Total page load time < 2 seconds
   - API response time < 500ms
   - No failed requests

### Test with Multiple Messages
1. Send 10+ messages as buyer
2. Login as seller
3. Check "My Products" page loads quickly
4. Verify all messages display correctly
5. No performance degradation

---

*Last Updated: January 2025*
