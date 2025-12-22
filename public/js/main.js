// Mini Marketplace - Frontend JavaScript
// Handles all client-side functionality and API calls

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
            updateNavForLoggedInUser(data.username, data.role);
            return true; // Return login status
        } else {
            // User is not logged in - update UI
            updateNavForLoggedOutUser();
            return false; // Return login status
        }
    } catch (error) {
        console.error('Error checking auth:', error);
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
    const heroSellBtn = document.getElementById('heroSellBtn'); // Hero section "Sell Product" button

    if (role === 'seller') {
        // SELLER NAVIGATION: Home, Sell Product, My Products, Logout
        if (sellLink) sellLink.style.display = 'block';
        if (myProductsLink) myProductsLink.style.display = 'block';
        if (heroSellBtn) heroSellBtn.style.display = 'inline-block'; // Show hero Sell button for sellers
    } else {
        // BUYER NAVIGATION: Home, Logout ONLY
        // Buyers cannot access seller-only pages (Sell Product, My Products)
        if (sellLink) sellLink.style.display = 'none';
        if (myProductsLink) myProductsLink.style.display = 'none';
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
    const heroSellBtn = document.getElementById('heroSellBtn');

    if (authLinks) authLinks.style.display = 'block';
    if (logoutLink) logoutLink.style.display = 'none';
    
    // Hide seller-only links for logged-out users
    if (sellLink) sellLink.style.display = 'none';
    if (myProductsLink) myProductsLink.style.display = 'none';
    if (heroSellBtn) heroSellBtn.style.display = 'none';
}

// Initialize page-specific functionality
function initializePage() {
    const path = window.location.pathname;

    if (path === '/' || path === '/index.html') {
        // Home page - load products
        loadProducts();
        setupFilters();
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

    container.innerHTML = products.map(product => `
        <div class="product-card">
            ${getProductImage(product.image)}
            <div class="product-card-content">
                <div class="product-header">
                    <h4>${escapeHtml(product.name)}</h4>
                    <span class="status-badge status-active">Active</span>
                </div>
                <span class="product-category">${escapeHtml(product.category)}</span>
                <p class="product-price">${parseFloat(product.price).toFixed(2)}</p>
                <div class="product-date">
                    <small>Listed on ${formatDate(product.created_at)}</small>
                </div>
                <div class="product-info">
                    <span class="product-condition">${escapeHtml(product.condition)}</span>
                    <span class="product-seller">Seller: ${escapeHtml(product.username)}</span>
                </div>
                ${product.description ? `<p class="product-description">${escapeHtml(product.description)}</p>` : ''}
                <div class="product-contact">
                    ${escapeHtml(product.contact)}
                </div>
            </div>
        </div>
    `).join('');
}

// Helper function to get product image HTML
function getProductImage(imagePath) {
    if (imagePath) {
        return `<img src="/uploads/${escapeHtml(imagePath)}" alt="Product" class="product-image">`;
    } else {
        return `<div class="product-image placeholder">📦</div>`;
    }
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

    container.innerHTML = products.map(product => `
        <div class="product-card ${product.status === 'inactive' ? 'product-inactive' : ''}">
            ${getProductImage(product.image)}
            <div class="product-card-content">
                <div class="product-header">
                    <h4>${escapeHtml(product.name)}</h4>
                    ${getStatusBadge(product.status)}
                </div>
                <span class="product-category">${escapeHtml(product.category)}</span>
                <p class="product-price">${parseFloat(product.price).toFixed(2)}</p>
                <div class="product-date">
                    <small>Listed on ${formatDate(product.created_at)}</small>
                </div>
                <div class="product-info">
                    <span class="product-condition">${escapeHtml(product.condition)}</span>
                </div>
                ${product.description ? `<p class="product-description">${escapeHtml(product.description)}</p>` : ''}
                <div class="product-contact">
                    ${escapeHtml(product.contact)}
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
    `).join('');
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
function getStatusBadge(status) {
    if (status === 'active') {
        return '<span class="status-badge status-active">Active</span>';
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
