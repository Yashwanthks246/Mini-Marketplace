// Mini Marketplace - Frontend JavaScript
// Handles all client-side functionality and API calls

// ===== GLOBAL STATE =====
// Store current user authentication state and role
let currentUserRole = null;
let isUserLoggedIn = false;
let currentUserId = null;

// ===== THEME MANAGEMENT =====

// Initialize theme on page load
function initializeTheme() {
    // Check if user has a saved theme preference in localStorage
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme === 'dark') {
        // Apply dark mode
        document.body.classList.add('dark-mode');
        updateThemeIcon('dark');
    } else {
        // Default to light mode
        document.body.classList.remove('dark-mode');
        document.body.classList.add('light-mode');
        updateThemeIcon('light');
    }
}

// Toggle between light and dark mode
function toggleTheme() {
    const body = document.body;
    
    // Check current theme and toggle
    if (body.classList.contains('dark-mode')) {
        // Switch to light mode
        body.classList.remove('dark-mode');
        body.classList.add('light-mode');
        localStorage.setItem('theme', 'light');
        updateThemeIcon('light');
    } else {
        // Switch to dark mode
        body.classList.remove('light-mode');
        body.classList.add('dark-mode');
        localStorage.setItem('theme', 'dark');
        updateThemeIcon('dark');
    }
}

// Update theme toggle button icon
function updateThemeIcon(theme) {
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
        // Moon icon for light mode (click to go dark)
        // Sun icon for dark mode (click to go light)
        themeIcon.textContent = theme === 'light' ? '🌙' : '☀️';
    }
}

// Setup theme toggle button
function setupThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}

// Check authentication status when page loads
document.addEventListener('DOMContentLoaded', async () => {
    initializeTheme();  // Initialize theme first
    setupThemeToggle(); // Setup theme toggle button
    
    // Check page authentication and only proceed if authorized
    const isAuthorized = await checkPageAuth();
    if (isAuthorized) {
        initializePage();
    }
});

// Check if user is logged in
async function checkAuth() {
    try {
        const response = await fetch('/api/auth/check');
        const data = await response.json();

        if (data.loggedIn) {
            // User is logged in - update UI with role
            // FIX: Store user role in global state for access control
            isUserLoggedIn = true;
            currentUserRole = data.role;
            currentUserId = data.userId;
            updateNavForLoggedInUser(data.username, data.role);
            return true; // Return login status
        } else {
            // User is not logged in - update UI
            // FIX: Clear global state
            isUserLoggedIn = false;
            currentUserRole = null;
            currentUserId = null;
            updateNavForLoggedOutUser();
            return false; // Return login status
        }
    } catch (error) {
        console.error('Error checking auth:', error);
        isUserLoggedIn = false;
        currentUserRole = null;
        return false;
    }
}

// Check if page requires authentication and redirect if needed
async function checkPageAuth() {
    const path = window.location.pathname;
    const protectedPages = ['/add-product', '/my-products'];
    
    // Check if current page requires authentication
    if (protectedPages.some(page => path.includes(page))) {
        const isLoggedIn = await checkAuth();
        if (!isLoggedIn) {
            // Redirect to login page
            window.location.href = '/login';
            return false;
        }
    } else {
        // For non-protected pages, still check auth to update nav
        await checkAuth();
    }
    return true;
}

// Update navigation for logged-in user
function updateNavForLoggedInUser(username, role) {
    const authLinks = document.getElementById('authLinks');
    const logoutLink = document.getElementById('logoutLink');
    const usernameDisplay = document.getElementById('usernameDisplay');

    if (authLinks) authLinks.style.display = 'none';
    if (logoutLink) logoutLink.style.display = 'block';
    if (usernameDisplay) usernameDisplay.textContent = `Hello, ${username}! (${role})`;

    // ===== ROLE-BASED NAVIGATION CONTROL =====
    // Update navigation links based on user role
    const sellLink = document.getElementById('sellLink');
    const myProductsLink = document.getElementById('myProductsLink');
    const myMessagesLink = document.getElementById('myMessagesLink');
    const heroSellBtn = document.getElementById('heroSellBtn'); // Hero section "Sell Product" button

    if (role === 'seller') {
        // SELLER NAVIGATION: Home, Sell Product, My Products, Logout
        if (sellLink) sellLink.style.display = 'block';
        if (myProductsLink) myProductsLink.style.display = 'block';
        if (myMessagesLink) myMessagesLink.style.display = 'none'; // Hide My Messages for sellers
        if (heroSellBtn) heroSellBtn.style.display = 'inline-block'; // Show hero Sell button for sellers
    } else {
        // BUYER NAVIGATION: Home, My Messages, Logout ONLY
        // Buyers cannot access seller-only pages (Sell Product, My Products)
        if (sellLink) sellLink.style.display = 'none';
        if (myProductsLink) myProductsLink.style.display = 'none';
        if (myMessagesLink) myMessagesLink.style.display = 'block'; // Show My Messages for buyers
        if (heroSellBtn) heroSellBtn.style.display = 'none'; // Hide hero Sell button for buyers
    }

    // Add logout handler (remove existing to prevent duplicates)
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        // Remove existing listener by cloning the button
        const newLogoutBtn = logoutBtn.cloneNode(true);
        logoutBtn.parentNode.replaceChild(newLogoutBtn, logoutBtn);
        // Add new listener
        newLogoutBtn.addEventListener('click', handleLogout);
    }
}

// Update navigation for logged-out user
function updateNavForLoggedOutUser() {
    const authLinks = document.getElementById('authLinks');
    const logoutLink = document.getElementById('logoutLink');
    const sellLink = document.getElementById('sellLink');
    const myProductsLink = document.getElementById('myProductsLink');
    const myMessagesLink = document.getElementById('myMessagesLink');
    const heroSellBtn = document.getElementById('heroSellBtn');

    if (authLinks) authLinks.style.display = 'block';
    if (logoutLink) logoutLink.style.display = 'none';
    
    // Hide all role-specific links for logged-out users
    if (sellLink) sellLink.style.display = 'none';
    if (myProductsLink) myProductsLink.style.display = 'none';
    if (myMessagesLink) myMessagesLink.style.display = 'none';
    if (heroSellBtn) heroSellBtn.style.display = 'none';
}

// Initialize page-specific functionality
function initializePage() {
    const path = window.location.pathname;

    if (path === '/' || path === '/index.html') {
        // Home page - load products and show safety notice
        loadProducts();
        setupFilters();
        // FIX ISSUE 1: Only show safety notice for logged-in BUYERS
        displaySafetyNotice();
    } else if (path === '/login' || path === '/login.html') {
        // Login page
        setupLoginForm();
    } else if (path === '/register' || path === '/register.html') {
        // Register page
        setupRegisterForm();
    } else if (path === '/add-product' || path === '/add-product.html') {
        // Add product page
        setupAddProductForm();
    } else if (path === '/my-products' || path === '/my-products.html') {
        // My products page
        loadMyProducts();
        loadSellerMessages(); // Load buyer messages for sellers
    } else if (path === '/my-messages' || path === '/my-messages.html') {
        // My messages page (buyer inbox)
        loadBuyerConversations();
    }
}

// ===== HOME PAGE FUNCTIONS =====

// Load and display all products
async function loadProducts() {
    const productsGrid = document.getElementById('productsGrid');
    
    // Get current filter values
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const sortFilter = document.getElementById('sortFilter');

    const search = searchInput ? searchInput.value : '';
    const category = categoryFilter ? categoryFilter.value : 'all';
    const sort = sortFilter ? sortFilter.value : 'newest';

    // Build query string
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category !== 'all') params.append('category', category);
    if (sort !== 'newest') params.append('sort', sort);

    try {
        const response = await fetch(`/api/products?${params.toString()}`);
        const data = await response.json();

        if (data.success) {
            displayProducts(data.products, productsGrid);
        } else {
            productsGrid.innerHTML = '<p class="error">Error loading products</p>';
        }
    } catch (error) {
        console.error('Error loading products:', error);
        productsGrid.innerHTML = '<p class="error">Error loading products</p>';
    }
}

// Display products in grid
function displayProducts(products, container) {
    if (products.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No products found</h3>
                <p>Try adjusting your search or filters!</p>
                <a href="/" class="btn btn-primary">View All Products</a>
            </div>
        `;
        return;
    }

    container.innerHTML = products.map(product => {
        // FEATURE 4: Get freshness tag
        const freshnessTag = getProductFreshnessTag(product.created_at);
        
        // FEATURE 2: Get seller trust badge (using seller_product_count from API)
        const trustBadge = getSellerTrustBadge(product.seller_product_count || 0);
        
        return `
        <div class="product-card" ${isUserLoggedIn && currentUserRole === 'buyer' ? `onclick="showProductDetails(${product.id})"` : ''}>
            ${getProductImage(product.image)}
            <div class="product-card-content">
                <div class="product-header">
                    <h4>${escapeHtml(product.name)}</h4>
                    <span class="status-badge status-active">Active</span>
                </div>
                
                <!-- FEATURE 4: Freshness Tag -->
                <span class="freshness-tag ${freshnessTag.class}">${freshnessTag.label}</span>
                
                <span class="product-category">${escapeHtml(product.category)}</span>
                <p class="product-price">₹${parseFloat(product.price).toFixed(2)}</p>
                <div class="product-date">
                    <small>Listed on ${formatDate(product.created_at)}</small>
                </div>
                <div class="product-info">
                    <span class="product-condition">${escapeHtml(product.condition)}</span>
                    
                    <!-- FEATURE 2: Seller Trust Badge -->
                    <span class="seller-trust-badge ${trustBadge.class}">${trustBadge.label}</span>
                </div>
                <div class="product-seller-info">
                    <small>Seller: ${escapeHtml(product.username)}</small>
                </div>
                ${product.description ? `<p class="product-description">${escapeHtml(product.description)}</p>` : ''}
                ${
                    // FEATURE 1: Hide contact for guests - only show for logged-in users
                    isUserLoggedIn 
                    ? `<div class="product-contact">
                        📞 ${escapeHtml(product.contact)}
                    </div>`
                    : '<div class="product-contact-hidden">🔒 Login to view contact</div>'
                }
                ${
                    // FIX ISSUE 3: Only show "View Full Details" button for logged-in BUYERS
                    isUserLoggedIn && currentUserRole === 'buyer' 
                    ? `<button class="btn btn-primary view-details-btn" onclick="event.stopPropagation(); showProductDetails(${product.id})">
                        View Full Details
                    </button>`
                    : ''
                }
            </div>
        </div>
    `;
    }).join('');
}

// Helper function to get product image HTML
function getProductImage(imagePath) {
    if (imagePath) {
        return `<img src="/uploads/${escapeHtml(imagePath)}" alt="Product" class="product-image">`;
    } else {
        return `<div class="product-image placeholder">📦</div>`;
    }
}

// ===== FEATURE 4: Product Urgency/Freshness Tag =====
// Calculate how fresh a product listing is based on upload date
function getProductFreshnessTag(createdAt) {
    const now = new Date();
    const productDate = new Date(createdAt);
    const diffInDays = Math.floor((now - productDate) / (1000 * 60 * 60 * 24));
    
    if (diffInDays <= 2) {
        return { label: 'Just Posted', class: 'freshness-new' };
    } else if (diffInDays <= 7) {
        return { label: 'Active Listing', class: 'freshness-active' };
    } else {
        return { label: 'Old Listing', class: 'freshness-old' };
    }
}

// ===== FEATURE 2: Seller Trust Level Indicator =====
// Calculate seller trust based on number of products posted
// This will be provided by backend API
function getSellerTrustBadge(productCount) {
    if (productCount >= 3) {
        return { label: '✓ Verified Seller', class: 'trust-verified' };
    } else {
        return { label: 'New Seller', class: 'trust-new' };
    }
}

// ===== FEATURE 1: Smart Buying Guide =====
// FIX ISSUE 2: Generic buying tips for ALL products (not category-specific)
function getBuyingGuideTips() {
    // Generic tips applicable to all second-hand products
    return [
        '👁️ Inspect item thoroughly before purchase',
        '🔍 Check for any damage, defects, or wear and tear',
        '💰 Negotiate price based on item condition',
        '📸 Ask for additional photos from different angles if needed',
        '❓ Ask questions about usage history and age of item',
        '🤝 Meet in public, well-lit places for safety',
        '📄 Ask for original bill/receipt if available',
        '✅ Test functionality before making payment',
        '🚫 Never make advance payments',
        '📏 Verify dimensions, size, or specifications match your needs'
    ];
}

// ===== FEATURE 3: Price Fairness Indicator =====
// This will be provided by backend API comparing with category average
function getPriceFairnessIndicator(productPrice, averagePrice) {
    // FIX ISSUE 1: Strict check - only show unavailable if truly no data
    // Handle case where there's only one product in category (averagePrice = 0)
    if (averagePrice === null || averagePrice === undefined || isNaN(averagePrice)) {
        return { label: 'Not enough data for comparison', class: 'price-unknown' };
    }
    
    // If average is 0, it means this is the only product in category
    if (averagePrice === 0) {
        return { label: 'First product in this category', class: 'price-unknown' };
    }
    
    const difference = ((productPrice - averagePrice) / averagePrice) * 100;
    
    if (difference > 20) {
        return { label: '⚠️ Price is higher than average', class: 'price-high' };
    } else if (difference > 10) {
        return { label: '💰 Price is slightly above average', class: 'price-above' };
    } else {
        return { label: '✓ Price seems reasonable', class: 'price-fair' };
    }
}

// ===== FEATURE 5: Check Product Expiry =====
// Check if product should be marked as expired (30+ days)
function isProductExpired(createdAt) {
    const now = new Date();
    const productDate = new Date(createdAt);
    const diffInDays = Math.floor((now - productDate) / (1000 * 60 * 60 * 24));
    return diffInDays >= 30;
}

// Setup search and filter functionality
function setupFilters() {
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const sortFilter = document.getElementById('sortFilter');

    if (searchBtn) {
        searchBtn.addEventListener('click', loadProducts);
    }

    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                loadProducts();
            }
        });
    }

    if (categoryFilter) {
        categoryFilter.addEventListener('change', loadProducts);
    }

    if (sortFilter) {
        sortFilter.addEventListener('change', loadProducts);
    }
}

// ===== LOGIN PAGE FUNCTIONS =====

function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const messageDiv = document.getElementById('loginMessage');

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (data.success) {
            showMessage(messageDiv, 'Login successful! Redirecting...', 'success');
            setTimeout(() => {
                // Redirect based on user role
                if (data.user.role === 'seller') {
                    window.location.href = '/my-products';
                } else {
                    window.location.href = '/';
                }
            }, 1500);
        } else {
            showMessage(messageDiv, data.message, 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showMessage(messageDiv, 'Error logging in. Please try again.', 'error');
    }
}

// ===== REGISTER PAGE FUNCTIONS =====

// Password validation rules using regular expressions
const passwordRules = {
    minLength: /.{8,}/,                    // At least 8 characters
    uppercase: /[A-Z]/,                    // At least one uppercase letter
    lowercase: /[a-z]/,                    // At least one lowercase letter
    number: /[0-9]/,                       // At least one number
    special: /[@#$%!&*]/                   // At least one special character
};

function setupRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    // Add real-time password validation
    if (passwordInput) {
        passwordInput.addEventListener('input', validatePasswordStrength);
    }

    // Add real-time password match checking
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', checkPasswordMatch);
    }
}

// Validate password strength in real-time
function validatePasswordStrength() {
    const password = document.getElementById('password').value;
    const strengthBar = document.getElementById('passwordStrength');
    
    // Check each rule
    const lengthValid = passwordRules.minLength.test(password);
    const uppercaseValid = passwordRules.uppercase.test(password);
    const lowercaseValid = passwordRules.lowercase.test(password);
    const numberValid = passwordRules.number.test(password);
    const specialValid = passwordRules.special.test(password);

    // Update rule indicators in the UI
    updateRuleIndicator('rule-length', lengthValid);
    updateRuleIndicator('rule-uppercase', uppercaseValid);
    updateRuleIndicator('rule-lowercase', lowercaseValid);
    updateRuleIndicator('rule-number', numberValid);
    updateRuleIndicator('rule-special', specialValid);

    // Calculate password strength
    const validRules = [lengthValid, uppercaseValid, lowercaseValid, numberValid, specialValid].filter(Boolean).length;
    
    // Update strength bar
    if (password.length === 0) {
        strengthBar.className = 'password-strength';
    } else if (validRules <= 2) {
        strengthBar.className = 'password-strength weak';
    } else if (validRules <= 4) {
        strengthBar.className = 'password-strength medium';
    } else {
        strengthBar.className = 'password-strength strong';
    }

    // Check password match if confirm password has value
    checkPasswordMatch();
}

// Update individual rule indicator
function updateRuleIndicator(ruleId, isValid) {
    const ruleElement = document.getElementById(ruleId);
    if (ruleElement) {
        if (isValid) {
            ruleElement.classList.add('valid');
            ruleElement.classList.remove('invalid');
            ruleElement.textContent = ruleElement.textContent.replace('✗', '✓');
        } else {
            ruleElement.classList.remove('valid');
            ruleElement.classList.add('invalid');
            if (!ruleElement.textContent.startsWith('✗')) {
                ruleElement.textContent = ruleElement.textContent.replace('✓', '✗');
            }
        }
    }
}

// Check if password and confirm password match
function checkPasswordMatch() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const matchIndicator = document.getElementById('passwordMatch');

    if (!matchIndicator) return;

    if (confirmPassword.length === 0) {
        matchIndicator.classList.remove('show');
        return;
    }

    matchIndicator.classList.add('show');

    if (password === confirmPassword) {
        matchIndicator.className = 'password-match show match';
        matchIndicator.textContent = '✓ Passwords match';
    } else {
        matchIndicator.className = 'password-match show no-match';
        matchIndicator.textContent = '✗ Passwords do not match';
    }
}

// Check if password meets all requirements
function isPasswordStrong(password) {
    return passwordRules.minLength.test(password) &&
           passwordRules.uppercase.test(password) &&
           passwordRules.lowercase.test(password) &&
           passwordRules.number.test(password) &&
           passwordRules.special.test(password);
}

async function handleRegister(e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const messageDiv = document.getElementById('registerMessage');

    // Get selected role
    const roleInput = document.querySelector('input[name="role"]:checked');
    if (!roleInput) {
        showMessage(messageDiv, 'Please select a role (Buyer or Seller)', 'error');
        return;
    }
    const role = roleInput.value;

    // Validate password strength before submission
    if (!isPasswordStrong(password)) {
        showMessage(messageDiv, 'Password does not meet all requirements. Please check the rules below.', 'error');
        return;
    }

    // Validate passwords match
    if (password !== confirmPassword) {
        showMessage(messageDiv, 'Passwords do not match!', 'error');
        return;
    }

    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password, role })
        });

        const data = await response.json();

        if (data.success) {
            showMessage(messageDiv, `Registration successful as ${role}! Redirecting to login...`, 'success');
            setTimeout(() => {
                window.location.href = '/login';
            }, 2000);
        } else {
            showMessage(messageDiv, data.message, 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showMessage(messageDiv, 'Error registering. Please try again.', 'error');
    }
}

// ===== ADD PRODUCT PAGE FUNCTIONS =====

// Image validation constants
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB in bytes
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];

function setupAddProductForm() {
    const addProductForm = document.getElementById('addProductForm');
    const imageInput = document.getElementById('productImage');
    
    if (addProductForm) {
        addProductForm.addEventListener('submit', handleAddProduct);
    }

    // Add image validation and preview
    if (imageInput) {
        imageInput.addEventListener('change', handleImageSelection);
    }
}

// Handle image file selection
function handleImageSelection(e) {
    const file = e.target.files[0];
    const errorDiv = document.getElementById('imageError');
    const previewContainer = document.getElementById('imagePreview');

    // Clear previous errors and preview
    errorDiv.classList.remove('show');
    errorDiv.textContent = '';
    previewContainer.classList.remove('show');
    previewContainer.innerHTML = '';

    if (!file) {
        return;
    }

    // Validate file type
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        errorDiv.textContent = 'Invalid file type. Please upload JPG, JPEG, or PNG image.';
        errorDiv.classList.add('show');
        e.target.value = ''; // Clear the input
        return;
    }

    // Validate file size (max 2MB)
    if (file.size > MAX_IMAGE_SIZE) {
        errorDiv.textContent = `File size is ${(file.size / 1024 / 1024).toFixed(2)}MB. Maximum allowed is 2MB.`;
        errorDiv.classList.add('show');
        e.target.value = ''; // Clear the input
        return;
    }

    // Show preview using FileReader
    const reader = new FileReader();
    reader.onload = function(event) {
        previewContainer.innerHTML = `
            <div class="preview-label">Image Preview:</div>
            <img src="${event.target.result}" alt="Product Preview">
            <button type="button" class="remove-image-btn" onclick="removeImagePreview()">Remove Image</button>
        `;
        previewContainer.classList.add('show');
    };
    reader.readAsDataURL(file);
}

// Remove image preview
function removeImagePreview() {
    const imageInput = document.getElementById('productImage');
    const previewContainer = document.getElementById('imagePreview');
    const errorDiv = document.getElementById('imageError');

    imageInput.value = '';
    previewContainer.classList.remove('show');
    previewContainer.innerHTML = '';
    errorDiv.classList.remove('show');
    errorDiv.textContent = '';
}

async function handleAddProduct(e) {
    e.preventDefault();

    const messageDiv = document.getElementById('productMessage');

    // Create FormData object to handle file upload
    const formData = new FormData();
    formData.append('name', document.getElementById('productName').value);
    formData.append('category', document.getElementById('category').value);
    formData.append('price', document.getElementById('price').value);
    formData.append('condition', document.getElementById('condition').value);
    formData.append('description', document.getElementById('description').value);
    formData.append('contact', document.getElementById('contact').value);

    // Add image file (mandatory field)
    const imageFile = document.getElementById('productImage').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }

    try {
        const response = await fetch('/api/products', {
            method: 'POST',
            body: formData // Send FormData directly (no Content-Type header needed)
        });

        const data = await response.json();

        if (data.success) {
            showMessage(messageDiv, 'Product listed successfully!', 'success');
            // Reset form
            e.target.reset();
            // Clear image preview
            removeImagePreview();
            // Redirect to my products page after 2 seconds
            setTimeout(() => {
                window.location.href = '/my-products';
            }, 2000);
        } else {
            showMessage(messageDiv, data.message, 'error');
        }
    } catch (error) {
        console.error('Error adding product:', error);
        showMessage(messageDiv, 'Error adding product. Please try again.', 'error');
    }
}

// ===== MY PRODUCTS PAGE FUNCTIONS =====

async function loadMyProducts() {
    const myProductsGrid = document.getElementById('myProductsGrid');

    try {
        const response = await fetch('/api/products/my');
        const data = await response.json();

        if (data.success) {
            displayMyProducts(data.products, myProductsGrid);
        } else {
            // User might not be logged in
            if (data.message.includes('login')) {
                window.location.href = '/login';
            } else {
                myProductsGrid.innerHTML = '<p class="error">Error loading your products</p>';
            }
        }
    } catch (error) {
        console.error('Error loading products:', error);
        myProductsGrid.innerHTML = '<p class="error">Error loading your products</p>';
    }
}

function displayMyProducts(products, container) {
    if (products.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>You haven't listed any products yet</h3>
                <p>Start selling your second-hand goods today!</p>
                <a href="/add-product" class="btn btn-primary">Add Your First Product</a>
            </div>
        `;
        return;
    }

    container.innerHTML = products.map(product => {
        // FEATURE 5: Check if product is expired
        const displayStatus = product.display_status || product.status;
        const isExpired = displayStatus === 'expired';
        const isInactive = product.status === 'inactive';
        
        return `
        <div class="product-card ${isInactive || isExpired ? 'product-inactive' : ''}">
            ${getProductImage(product.image)}
            <div class="product-card-content">
                <div class="product-header">
                    <h4>${escapeHtml(product.name)}</h4>
                    ${getStatusBadge(product.status, displayStatus)}
                </div>
                
                ${isExpired ? '<div class="expiry-notice">⚠️ This listing has expired. Reactivate to show it to buyers.</div>' : ''}
                
                <span class="product-category">${escapeHtml(product.category)}</span>
                <p class="product-price">₹${parseFloat(product.price).toFixed(2)}</p>
                <div class="product-date">
                    <small>Listed on ${formatDate(product.created_at)}</small>
                    ${product.days_old ? `<small> (${Math.floor(product.days_old)} days old)</small>` : ''}
                </div>
                <div class="product-info">
                    <span class="product-condition">${escapeHtml(product.condition)}</span>
                </div>
                ${product.description ? `<p class="product-description">${escapeHtml(product.description)}</p>` : ''}
                <div class="product-contact">
                    📞 ${escapeHtml(product.contact)}
                </div>
                <div class="product-actions">
                    ${product.status === 'active' 
                        ? `<button class="btn-status" onclick="toggleProductStatus(${product.id}, 'inactive')">Mark as Sold</button>` 
                        : `<button class="btn-status btn-reactivate" onclick="toggleProductStatus(${product.id}, 'active')">Reactivate</button>`
                    }
                    <button class="btn-delete" onclick="deleteProduct(${product.id})">Delete</button>
                </div>
            </div>
        </div>
    `;
    }).join('');
}

// Toggle product status (active/inactive)
async function toggleProductStatus(productId, newStatus) {
    const actionText = newStatus === 'inactive' ? 'mark this product as sold' : 'reactivate this product';
    
    if (!confirm(`Are you sure you want to ${actionText}?`)) {
        return;
    }

    try {
        const response = await fetch(`/api/products/${productId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });

        const data = await response.json();

        if (data.success) {
            // Reload products to show updated status
            loadMyProducts();
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Error updating product status:', error);
        alert('Error updating product status. Please try again.');
    }
}

// Delete product function
async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }

    try {
        const response = await fetch(`/api/products/${productId}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            // Reload products after deletion
            loadMyProducts();
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        alert('Error deleting product. Please try again.');
    }
}

// ===== SELLER MESSAGES FUNCTION =====

// Load messages received by seller
async function loadSellerMessages() {
    const messagesContainer = document.getElementById('messagesContainer');
    
    if (!messagesContainer) return; // Not on my-products page
    
    try {
        const response = await fetch('/api/messages/received');
        const data = await response.json();
        
        if (data.success) {
            if (data.messages && data.messages.length > 0) {
                messagesContainer.innerHTML = renderMessages(data.messages);
            } else {
                messagesContainer.innerHTML = '<p class="no-data">📭 No messages yet. When buyers contact you about your products, their messages will appear here.</p>';
            }
        } else {
            messagesContainer.innerHTML = '<p class="error-message">❌ Error loading messages</p>';
        }
    } catch (error) {
        console.error('Error loading messages:', error);
        messagesContainer.innerHTML = '<p class="error-message">❌ Error loading messages</p>';
    }
}

// Render messages list
function renderMessages(messages) {
    return messages.map(msg => {
        return `
            <div class="message-item" data-message-id="${msg.id}">
                <div class="message-header">
                    <div class="message-product">
                        <strong>📦 Product:</strong> ${escapeHtml(msg.product_title)}
                        ${msg.product_category ? `<span class="product-category-tag">(${escapeHtml(msg.product_category)})</span>` : ''}
                    </div>
                    <div class="message-date">
                        🕒 ${formatDateTime(msg.created_at)}
                    </div>
                </div>
                <div class="message-sender">
                    <strong>👤 From:</strong> ${escapeHtml(msg.sender_username)}
                </div>
                <div class="message-text">
                    ${escapeHtml(msg.message)}
                </div>
                <div class="message-actions">
                    <button class="reply-toggle-btn" onclick="toggleReplyForm(${msg.id})">💬 Reply to ${escapeHtml(msg.sender_username)}</button>
                    <button class="delete-message-btn" onclick="deleteMessage(${msg.id})">🗑️ Delete</button>
                </div>
                <div class="message-reply-section">
                    <div class="reply-form" id="replyForm-${msg.id}" style="display: none;">
                        <textarea 
                            id="replyText-${msg.id}" 
                            placeholder="Type your reply here..." 
                            rows="3" 
                            maxlength="500"
                            class="reply-textarea"
                        ></textarea>
                        <div class="reply-form-actions">
                            <span class="reply-char-count" id="replyCharCount-${msg.id}">0/500 characters</span>
                            <div>
                                <button type="button" class="btn btn-secondary" onclick="toggleReplyForm(${msg.id})">Cancel</button>
                                <button type="button" class="btn btn-primary" onclick="sendReply(${msg.id})">Send Reply</button>
                            </div>
                        </div>
                        <div id="replyStatus-${msg.id}" class="message-status"></div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Format date and time for messages
function formatDateTime(dateString) {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    
    // Format: "24 Dec 2025" (date only, no time)
    const day = date.getDate();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    
    return `${day} ${month} ${year}`;
}

// Toggle reply form visibility
function toggleReplyForm(messageId) {
    const replyForm = document.getElementById(`replyForm-${messageId}`);
    const textarea = document.getElementById(`replyText-${messageId}`);
    
    if (replyForm.style.display === 'none') {
        replyForm.style.display = 'block';
        textarea.focus();
        // Add character count listener
        textarea.addEventListener('input', () => updateReplyCharCount(messageId));
    } else {
        replyForm.style.display = 'none';
        textarea.value = '';
        updateReplyCharCount(messageId);
    }
}

// Update character count for reply textarea
function updateReplyCharCount(messageId) {
    const textarea = document.getElementById(`replyText-${messageId}`);
    const charCount = document.getElementById(`replyCharCount-${messageId}`);
    
    if (textarea && charCount) {
        const count = textarea.value.length;
        charCount.textContent = `${count}/500 characters`;
        
        if (count > 450) {
            charCount.style.color = '#ef4444';
        } else {
            charCount.style.color = 'var(--text-secondary)';
        }
    }
}

// Send reply to buyer
async function sendReply(messageId) {
    const textarea = document.getElementById(`replyText-${messageId}`);
    const statusDiv = document.getElementById(`replyStatus-${messageId}`);
    const replyText = textarea.value.trim();
    
    if (!replyText) {
        showMessageStatus(statusDiv, 'Please enter a reply', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/messages/reply', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                messageId: messageId,
                replyText: replyText
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessageStatus(statusDiv, '✅ Reply sent successfully!', 'success');
            textarea.value = '';
            updateReplyCharCount(messageId);
            
            // Hide form after successful send
            setTimeout(() => {
                toggleReplyForm(messageId);
            }, 2000);
        } else {
            showMessageStatus(statusDiv, data.message || 'Failed to send reply', 'error');
        }
    } catch (error) {
        console.error('Error sending reply:', error);
        showMessageStatus(statusDiv, 'Error sending reply. Please try again.', 'error');
    }
}

// Delete a message (soft delete)
async function deleteMessage(messageId) {
    if (!confirm('Are you sure you want to delete this message? This action cannot be undone.')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/messages/delete/${messageId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Remove message from UI
            const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
            if (messageElement) {
                messageElement.style.transition = 'opacity 0.3s';
                messageElement.style.opacity = '0';
                setTimeout(() => {
                    messageElement.remove();
                    
                    // Check if there are no more messages
                    if (currentUserRole === 'seller') {
                        const messagesContainer = document.getElementById('messagesContainer');
                        if (messagesContainer && messagesContainer.querySelectorAll('.message-item').length === 0) {
                            messagesContainer.innerHTML = '<p class="no-data">📭 No messages yet</p>';
                        }
                    } else if (currentUserRole === 'buyer') {
                        // Check in conversation modal
                        const conversationMessages = document.querySelector('.conversation-messages');
                        if (conversationMessages && conversationMessages.querySelectorAll('.conversation-message').length === 0) {
                            closeConversationModal();
                            // Reload conversations list
                            loadBuyerConversations();
                        }
                    }
                }, 300);
            }
        } else {
            alert(data.message || 'Failed to delete message');
        }
    } catch (error) {
        console.error('Error deleting message:', error);
        alert('Error deleting message. Please try again.');
    }
}

// ===== BUYER CONVERSATION FUNCTIONS =====

// Load buyer conversations (buyer inbox)
async function loadBuyerConversations() {
    const conversationsContainer = document.getElementById('conversationsContainer');
    
    if (!conversationsContainer) return; // Not on my-messages page
    
    console.log('[BUYER MESSAGES] Loading conversations...');
    
    try {
        const response = await fetch('/api/messages/buyer/sent');
        console.log('[BUYER MESSAGES] Response status:', response.status);
        
        const data = await response.json();
        console.log('[BUYER MESSAGES] Response data:', data);
        
        if (data.success) {
            if (data.conversations && data.conversations.length > 0) {
                console.log('[BUYER MESSAGES] Rendering', data.conversations.length, 'conversations');
                conversationsContainer.innerHTML = renderBuyerConversations(data.conversations);
            } else {
                console.log('[BUYER MESSAGES] No conversations found');
                conversationsContainer.innerHTML = '<p class="no-data">📭 No conversations yet. Send a message to a seller to start a conversation.</p>';
            }
        } else {
            console.error('[BUYER MESSAGES] Error response:', data.message);
            conversationsContainer.innerHTML = `<p class="error-message">❌ ${data.message || 'Error loading conversations'}</p>`;
        }
    } catch (error) {
        console.error('[BUYER MESSAGES] Fetch error:', error);
        conversationsContainer.innerHTML = '<p class="error-message">❌ Error loading conversations. Please try again.</p>';
    }
}

// Render buyer conversations list
function renderBuyerConversations(conversations) {
    return conversations.map(conv => {
        return `
            <div class="conversation-item" onclick="viewConversation(${conv.product_id})">
                <div class="conversation-header">
                    <div class="conversation-product">
                        <strong>📦 ${escapeHtml(conv.product_title)}</strong>
                        ${conv.product_category ? `<span class="product-category-tag">(${escapeHtml(conv.product_category)})</span>` : ''}
                    </div>
                    <div class="conversation-price">₹${conv.price}</div>
                </div>
                <div class="conversation-seller">
                    <strong>💼 Seller:</strong> ${escapeHtml(conv.seller_username)}
                </div>
                <div class="conversation-date">
                    <strong>Last message:</strong> ${formatDateTime(conv.last_message_time)}
                </div>
                <button class="view-conversation-btn">View Conversation →</button>
            </div>
        `;
    }).join('');
}

// View full conversation for a product
async function viewConversation(productId) {
    console.log('[CONVERSATION] Loading conversation for product:', productId);
    
    try {
        const response = await fetch(`/api/messages/conversation/${productId}`);
        console.log('[CONVERSATION] Response status:', response.status);
        
        const data = await response.json();
        console.log('[CONVERSATION] Response data:', data);
        
        if (data.success) {
            if (data.messages && data.messages.length > 0) {
                showConversationModal(data.messages);
            } else {
                alert('No messages found in this conversation');
            }
        } else {
            console.error('[CONVERSATION] Error:', data.message);
            alert(data.message || 'Error loading conversation');
        }
    } catch (error) {
        console.error('[CONVERSATION] Fetch error:', error);
        alert('Error loading conversation. Please try again.');
    }
}

// Show conversation modal with all messages
function showConversationModal(messages) {
    if (messages.length === 0) {
        alert('No messages in this conversation');
        return;
    }
    
    const productTitle = messages[0].product_title;
    
    const modalHTML = `
        <div class="modal-overlay" onclick="closeConversationModal(event)">
            <div class="conversation-modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h2>💬 Conversation about: ${escapeHtml(productTitle)}</h2>
                    <button class="close-modal" onclick="closeConversationModal()">&times;</button>
                </div>
                <div class="conversation-messages">
                    ${messages.map(msg => `
                        <div class="conversation-message ${msg.sender_role === 'buyer' ? 'buyer-message' : 'seller-message'}" data-message-id="${msg.id}">
                            <div class="message-meta">
                                <strong>${msg.sender_role === 'buyer' ? '👤 You' : '💼 Seller'} (${escapeHtml(msg.sender_username)})</strong>
                                <span class="message-timestamp">${formatDateTime(msg.created_at)}</span>
                            </div>
                            <div class="message-bubble">
                                ${escapeHtml(msg.message)}
                            </div>
                            ${msg.receiver_id === currentUserId ? `
                                <button class="delete-message-btn-small" onclick="deleteMessage(${msg.id})">🗑️ Delete</button>
                            ` : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    document.body.style.overflow = 'hidden';
}

// Close conversation modal
function closeConversationModal(event) {
    if (event && event.target.classList.contains('conversation-modal-content')) {
        return; // Don't close if clicking inside modal content
    }
    
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.remove();
        document.body.style.overflow = '';
    }
}

// ===== LOGOUT FUNCTION =====

async function handleLogout(e) {
    e.preventDefault();

    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST'
        });

        const data = await response.json();

        if (data.success) {
            window.location.href = '/login';
        }
    } catch (error) {
        console.error('Logout error:', error);
        alert('Error logging out. Please try again.');
    }
}

// ===== UTILITY FUNCTIONS =====

// Format date to user-friendly format (e.g., "22 Dec 2025")
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return date.toLocaleDateString('en-GB', options);
}

// Get status badge HTML
// FEATURE 5: Include expired status
function getStatusBadge(status, displayStatus) {
    // Use display_status if provided (includes expired check)
    const effectiveStatus = displayStatus || status;
    
    if (effectiveStatus === 'active') {
        return '<span class="status-badge status-active">Active</span>';
    } else if (effectiveStatus === 'expired') {
        return '<span class="status-badge status-expired">Expired (30+ days)</span>';
    } else {
        return '<span class="status-badge status-inactive">Sold</span>';
    }
}

// Display message to user
function showMessage(element, message, type) {
    if (!element) return;

    element.textContent = message;
    element.className = `message ${type} show`;
    
    // Hide message after 5 seconds
    setTimeout(() => {
        element.classList.remove('show');
    }, 5000);
}

// Escape HTML to prevent XSS attacks
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== FEATURE 1, 3, 6: Product Details Modal with Buying Guide, Price Fairness, and Safety Tips =====
async function showProductDetails(productId) {
    // FIX ISSUE 3 & 4: Check authentication and role before opening modal
    if (!isUserLoggedIn) {
        // Not logged in - redirect to login page
        alert('Please login to view product details');
        window.location.href = '/login';
        return;
    }
    
    if (currentUserRole !== 'buyer') {
        // User is seller - block access
        alert('Product details are only available for buyers');
        return;
    }
    
    try {
        // Fetch full product details including price analysis
        const response = await fetch(`/api/products/${productId}/details`);
        const data = await response.json();
        
        if (!data.success) {
            alert('Error loading product details');
            return;
        }
        
        const product = data.product;
        const categoryAvgPrice = data.categoryAveragePrice;
        
        // FIX ISSUE 2: Get generic buying tips (not category-specific)
        const buyingTips = getBuyingGuideTips();
        
        // Get price fairness indicator
        // FIX ISSUE 5: Ensure price is correctly used
        const priceFairness = getPriceFairnessIndicator(parseFloat(product.price), parseFloat(categoryAvgPrice));
        
        // Get freshness tag
        const freshnessTag = getProductFreshnessTag(product.created_at);
        
        // Get seller trust badge
        const trustBadge = getSellerTrustBadge(product.seller_product_count || 0);
        
        // Create modal HTML
        const modalHTML = `
            <div class="modal-overlay" onclick="closeProductDetails()">
                <div class="modal-content" onclick="event.stopPropagation()">
                    <button class="modal-close" onclick="closeProductDetails()">&times;</button>
                    
                    <div class="modal-body">
                        <div class="modal-left">
                            ${product.image 
                                ? `<img src="/uploads/${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" class="modal-product-image">` 
                                : '<div class="modal-product-image placeholder">📦</div>'}
                        </div>
                        
                        <div class="modal-right">
                            <div class="modal-header">
                                <h2>${escapeHtml(product.name)}</h2>
                                <span class="freshness-tag ${freshnessTag.class}">${freshnessTag.label}</span>
                            </div>
                            
                            <div class="modal-price-section">
                                <p class="modal-price">₹${parseFloat(product.price).toFixed(2)}</p>
                                
                                <!-- FEATURE 3: Price Fairness Indicator -->
                                <div class="price-fairness ${priceFairness.class}">
                                    ${priceFairness.label}
                                    ${categoryAvgPrice > 0 ? `<small>(Avg in ${product.category}: ₹${categoryAvgPrice.toFixed(2)})</small>` : ''}
                                </div>
                            </div>
                            
                            <div class="modal-info">
                                <span class="modal-category">📂 ${escapeHtml(product.category)}</span>
                                <span class="modal-condition">🏷️ Condition: ${escapeHtml(product.condition)}</span>
                            </div>
                            
                            <!-- FEATURE 2: Seller Trust Badge -->
                            <div class="modal-seller">
                                <span class="seller-trust-badge ${trustBadge.class}">${trustBadge.label}</span>
                                <span class="seller-name">Seller: ${escapeHtml(product.username)}</span>
                                <small>${product.seller_product_count} product(s) listed</small>
                            </div>
                            
                            <div class="modal-description">
                                <h3>Description</h3>
                                <p>${product.description ? escapeHtml(product.description) : 'No description provided'}</p>
                            </div>
                            
                            <!-- FEATURE 1: Contact Seller - Only show for logged-in users -->
                            ${isUserLoggedIn ? `
                            <div class="modal-contact">
                                <h3>Contact Seller</h3>
                                <p>📞 ${escapeHtml(product.contact)}</p>
                                <small>Listed on ${formatDate(product.created_at)}</small>
                            </div>
                            ` : ''}
                            
                            <!-- FEATURE 2: Send Message - Only show for BUYERS -->
                            ${currentUserRole === 'buyer' ? `
                            <div class="message-form-container">
                                <h3>💬 Send Message to Seller</h3>
                                <form id="messageForm" onsubmit="sendMessageToSeller(event, ${product.id})">
                                    <textarea 
                                        id="messageText" 
                                        placeholder="Ask about the product, negotiate price, or arrange a meeting..." 
                                        rows="4" 
                                        required
                                        maxlength="500"
                                    ></textarea>
                                    <div class="message-form-actions">
                                        <span class="char-count">0/500 characters</span>
                                        <button type="submit" class="btn btn-primary">Send Message</button>
                                    </div>
                                    <div id="messageStatus" class="message-status"></div>
                                </form>
                            </div>
                            ` : ''}
                            
                            <!-- FIX ISSUE 2: Smart Buying Guide - Only show for BUYERS -->
                            ${currentUserRole === 'buyer' ? `
                            <div class="buying-guide">
                                <h3>🛡️ Smart Buying Guide</h3>
                                <ul class="buying-tips">
                                    ${buyingTips.map(tip => `<li>${tip}</li>`).join('')}
                                </ul>
                            </div>
                            ` : ''}
                            
                            <!-- FIX ISSUE 2: Safety Notice - Only show for BUYERS -->
                            ${currentUserRole === 'buyer' ? `
                            <div class="safety-notice">
                                <h4>⚠️ Safety Reminders</h4>
                                <ul class="safety-tips">
                                    <li>❌ Never make advance payments</li>
                                    <li>🔒 Never share OTP or banking details</li>
                                    <li>🏙️ Always meet in public, well-lit places</li>
                                    <li>👥 Bring a friend if possible</li>
                                    <li>✅ Inspect product thoroughly before payment</li>
                                </ul>
                            </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Add modal to page
        const existingModal = document.querySelector('.modal-overlay');
        if (existingModal) {
            existingModal.remove();
        }
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        document.body.style.overflow = 'hidden';
        
        // ENHANCEMENT: Add click handler for buyer to preview image in full size
        if (currentUserRole === 'buyer' && product.image) {
            const modalImage = document.querySelector('.modal-product-image');
            if (modalImage && modalImage.tagName === 'IMG') {
                modalImage.addEventListener('click', function() {
                    showImagePreview(this.src, product.name);
                });
            }
        }
        
    } catch (error) {
        console.error('Error showing product details:', error);
        alert('Error loading product details');
    }
}

// Close product details modal
function closeProductDetails() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.remove();
        document.body.style.overflow = '';
    }
}

// ===== IMAGE PREVIEW FEATURE (Buyer Only) =====
// Show full-size image preview when buyer clicks on product image
function showImagePreview(imageSrc, altText) {
    // Create preview modal
    const previewHTML = `
        <div class="image-preview-modal" onclick="closeImagePreview()">
            <span class="image-preview-close">&times;</span>
            <img src="${imageSrc}" alt="${altText}" onclick="event.stopPropagation()">
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', previewHTML);
}

// Close image preview modal
function closeImagePreview() {
    const previewModal = document.querySelector('.image-preview-modal');
    if (previewModal) {
        previewModal.remove();
    }
}

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeProductDetails();
        closeImagePreview();
    }
});

// ===== FEATURE 2: Buyer-Seller Messaging Functions =====

// Send message to seller
async function sendMessageToSeller(event, productId) {
    event.preventDefault();
    
    const messageText = document.getElementById('messageText');
    const messageStatus = document.getElementById('messageStatus');
    const submitButton = event.target.querySelector('button[type="submit"]');
    
    if (!messageText.value.trim()) {
        showMessageStatus(messageStatus, 'Please enter a message', 'error');
        return;
    }
    
    // Disable submit button
    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';
    
    try {
        const response = await fetch('/api/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                productId: productId,
                message: messageText.value.trim()
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessageStatus(messageStatus, '✅ Message sent successfully!', 'success');
            messageText.value = ''; // Clear textarea
            updateCharCount(); // Reset character count
        } else {
            showMessageStatus(messageStatus, data.message || 'Failed to send message', 'error');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        showMessageStatus(messageStatus, 'Error sending message. Please try again.', 'error');
    } finally {
        // Re-enable submit button
        submitButton.disabled = false;
        submitButton.textContent = 'Send Message';
    }
}

// Show message status
function showMessageStatus(element, message, type) {
    if (!element) return;
    
    element.textContent = message;
    element.className = `message-status ${type}`;
    element.style.display = 'block';
    
    // Hide after 5 seconds
    setTimeout(() => {
        element.style.display = 'none';
    }, 5000);
}

// Update character count for message textarea
function updateCharCount() {
    const textarea = document.getElementById('messageText');
    const charCount = document.querySelector('.char-count');
    
    if (textarea && charCount) {
        const count = textarea.value.length;
        charCount.textContent = `${count}/500 characters`;
        
        if (count > 450) {
            charCount.style.color = '#ef4444';
        } else {
            charCount.style.color = 'var(--text-secondary)';
        }
    }
}

// Add event listener for textarea when modal opens
document.addEventListener('input', (e) => {
    if (e.target.id === 'messageText') {
        updateCharCount();
    }
});

// ===== FEATURE 6: Display Safety Notice on Home Page =====
function displaySafetyNotice() {
    // FIX ISSUE 1: Only show safety notice for logged-in BUYERS
    if (!isUserLoggedIn || currentUserRole !== 'buyer') {
        return; // Don't show for sellers or non-logged-in users
    }
    
    const mainContainer = document.querySelector('main.container');
    if (!mainContainer) return;
    
    // Check if safety notice already exists
    if (document.querySelector('.safety-notice-banner')) return;
    
    const safetyNoticeHTML = `
        <div class="safety-notice-banner">
            <h3>🛡️ Safety First - Buyer Protection Tips</h3>
            <div class="safety-tips-compact">
                <span>❌ No advance payments</span>
                <span>🔒 Never share OTP</span>
                <span>🏙️ Meet in public places</span>
                <span>✅ Inspect before paying</span>
            </div>
        </div>
    `;
    
    // Insert after hero section
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
        heroSection.insertAdjacentHTML('afterend', safetyNoticeHTML);
    }
}

