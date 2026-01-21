let cart = [];
let cartCount = 0;
let cartTotal = 0;

function addToCart(name, price) {
    console.log('Adding to cart:', name, price); // Debug log
    
    cart.push({ name, price });
    cartCount++;
    cartTotal += price;
    
    console.log('Cart updated:', cart, cartCount, cartTotal); // Debug log
    
    updateCartUI();
    showCartNotification(name);
}

function updateCartUI() {
    console.log('Updating cart UI...'); // Debug log
    
    const cartCountElement = document.getElementById('cart-count');
    const cartTotalElement = document.getElementById('cart-total');
    const cartItemsElement = document.getElementById('cart-items');
    const emptyCartElement = document.getElementById('empty-cart');
    
    if (!cartCountElement || !cartTotalElement || !cartItemsElement || !emptyCartElement) {
        console.error('Cart elements not found:', {
            cartCount: !!cartCountElement,
            cartTotal: !!cartTotalElement,
            cartItems: !!cartItemsElement,
            emptyCart: !!emptyCartElement
        });
        return;
    }
    
    cartCountElement.textContent = cartCount;
    cartTotalElement.textContent = '$' + cartTotal.toLocaleString();
    
    if (cart.length === 0) {
        emptyCartElement.style.display = 'block';
        cartItemsElement.innerHTML = '';
        cartItemsElement.appendChild(emptyCartElement);
    } else {
        emptyCartElement.style.display = 'none';
        cartItemsElement.innerHTML = cart.map(item => `
            <div class="flex items-center justify-between py-3 border-b">
                <div class="flex-1">
                    <h4 class="font-medium">${item.name}</h4>
                    <p class="text-pink-600 font-semibold">$${item.price.toLocaleString()}</p>
                </div>
                <button onclick="removeFromCart('${item.name}', ${item.price})" class="text-gray-400 hover:text-red-500 ml-4">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    }
    
    console.log('Cart UI updated successfully'); // Debug log
}

function removeFromCart(name, price) {
    const index = cart.findIndex(item => item.name === name && item.price === price);
    if (index > -1) {
        cart.splice(index, 1);
        cartCount--;
        cartTotal -= price;
        updateCartUI();
    }
}

function showCartNotification(productName) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg cart-notification';
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas fa-check-circle mr-2"></i>
            ${productName} added to cart!
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function toggleCart() {
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    
    if (cartSidebar.classList.contains('translate-x-full')) {
        cartSidebar.classList.remove('translate-x-full');
        cartOverlay.classList.remove('hidden');
    } else {
        cartSidebar.classList.add('translate-x-full');
        cartOverlay.classList.add('hidden');
    }
}

// Collection page functionality
function toggleFilters() {
    const filterSidebar = document.getElementById('filter-sidebar');
    if (filterSidebar) {
        filterSidebar.classList.toggle('active');
    }
}

// Horizontal Product Scroll Navigation
function scrollProducts(direction) {
    const productRow = document.querySelector('.product-row');
    if (!productRow) return;
    
    const scrollAmount = 300; // Scroll by 300px each time
    
    if (direction === 'left') {
        productRow.scrollBy({
            left: -scrollAmount,
            behavior: 'smooth'
        });
    } else if (direction === 'right') {
        productRow.scrollBy({
            left: scrollAmount,
            behavior: 'smooth'
        });
    }
}

// Auto-hide navigation arrows when at the beginning/end
function updateNavigationArrows() {
    const productRow = document.querySelector('.product-row');
    const leftArrow = document.querySelector('.nav-arrow-left');
    const rightArrow = document.querySelector('.nav-arrow-right');
    
    if (!productRow || !leftArrow || !rightArrow) return;
    
    const isAtStart = productRow.scrollLeft === 0;
    const isAtEnd = productRow.scrollLeft + productRow.clientWidth >= productRow.scrollWidth;
    
    leftArrow.style.opacity = isAtStart ? '0.5' : '1';
    leftArrow.style.pointerEvents = isAtStart ? 'none' : 'auto';
    
    rightArrow.style.opacity = isAtEnd ? '0.5' : '1';
    rightArrow.style.pointerEvents = isAtEnd ? 'none' : 'auto';
}

// Initialize navigation arrows when page loads
document.addEventListener('DOMContentLoaded', function() {
    const productRow = document.querySelector('.product-row');
    if (productRow) {
        // Update arrows initially
        updateNavigationArrows();
        
        // Update arrows on scroll
        productRow.addEventListener('scroll', updateNavigationArrows);
    }
});

function applyFilters() {
    const products = document.querySelectorAll('.product-card-square');
    const priceRange = document.getElementById('price-range').value;
    
    // Get selected categories
    const selectedCategories = [];
    const categoryCheckboxes = document.querySelectorAll('input[type="checkbox"]');
    categoryCheckboxes.forEach(checkbox => {
        if (checkbox.checked) {
            selectedCategories.push(checkbox.parentElement.textContent.trim());
        }
    });

    products.forEach(product => {
        const price = parseInt(product.dataset.price);
        let shouldShow = price <= priceRange;
        
        // If categories are selected, check if product matches
        if (selectedCategories.length > 0) {
            const productTitle = product.querySelector('.product-title').textContent.toLowerCase();
            const matchesCategory = selectedCategories.some(category => 
                productTitle.includes(category.toLowerCase())
            );
            shouldShow = shouldShow && matchesCategory;
        }
        
        if (shouldShow) {
            product.style.display = 'block';
        } else {
            product.style.display = 'none';
        }
    });

    // Update product count
    const visibleProducts = document.querySelectorAll('.product-card-square[style*="display: block"], .product-card-square:not([style*="display: none"])');
    const productCountElement = document.querySelector('.text-gray-600');
    if (productCountElement) {
        productCountElement.textContent = `Showing ${visibleProducts.length} products`;
    }
}

function sortProducts(sortBy) {
    const productRow = document.querySelector('.product-row');
    if (!productRow) return;
    
    const products = Array.from(productRow.querySelectorAll('.product-card-square'));
    
    products.sort((a, b) => {
        const priceA = parseInt(a.dataset.price);
        const priceB = parseInt(b.dataset.price);
        
        if (sortBy === 'price-low') return priceA - priceB;
        if (sortBy === 'price-high') return priceB - priceA;
        return 0;
    });
    
    // Clear and re-append sorted products
    productRow.innerHTML = '';
    products.forEach(product => productRow.appendChild(product));
}

// Pagination functionality
function goToPage(pageNumber) {
    // For now, this will just scroll to the top of the products section
    // In a real implementation, you would load different products for each page
    const productsSection = document.querySelector('.py-12');
    if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    // Update active page indicator
    document.querySelectorAll('.pagination-page').forEach(page => {
        page.classList.remove('bg-pink-600', 'text-white');
        page.classList.add('text-gray-600', 'hover:bg-pink-100');
    });
    
    const activePage = document.querySelector(`[data-page="${pageNumber}"]`);
    if (activePage) {
        activePage.classList.remove('text-gray-600', 'hover:bg-pink-100');
        activePage.classList.add('bg-pink-600', 'text-white');
    }
}

// Contact form functionality
function validateForm() {
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;
    
    if (!name || !email || !message) {
        alert('Please fill in all fields');
        return false;
    }
    
    if (!email.includes('@')) {
        alert('Please enter a valid email address');
        return false;
    }
    
    return true;
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    updateCartUI();
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Initialize price range slider
    const priceRange = document.getElementById('price-range');
    if (priceRange) {
        const priceValue = document.getElementById('price-value');
        priceRange.addEventListener('input', function() {
            priceValue.textContent = '$' + this.value;
        });
    }
});

// Product quick view modal
function openQuickView(productId) {
    const modal = document.getElementById('quick-view-modal');
    modal.classList.remove('hidden');
}

function closeQuickView() {
    const modal = document.getElementById('quick-view-modal');
    modal.classList.add('hidden');
}

// Newsletter subscription
function subscribeNewsletter() {
    const email = document.getElementById('newsletter-email').value;
    if (email && email.includes('@')) {
        alert('Thank you for subscribing to our newsletter!');
        document.getElementById('newsletter-email').value = '';
    } else {
        alert('Please enter a valid email address');
    }
}

// Hero Section Button Functions
function shopNow() {
    // Navigate to collections page
    window.location.href = 'collections.html';
}

function exploreCollections() {
    // Navigate to collections page
    window.location.href = 'collections.html';
}

// Enhanced Shopping Experience
function quickShop(productName, price) {
    // Add to cart and show notification
    addToCart(productName, price);
    
    // Show success message
    showNotification(`${productName} added to cart!`, 'success');
}

// Enhanced Notification System
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 transition-all duration-300 transform translate-x-full`;
    
    // Set colors based on type
    switch(type) {
        case 'success':
            notification.className += ' bg-green-500 text-white';
            break;
        case 'error':
            notification.className += ' bg-red-500 text-white';
            break;
        case 'warning':
            notification.className += ' bg-yellow-500 text-white';
            break;
        default:
            notification.className += ' bg-blue-500 text-white';
    }
    
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'} mr-2"></i>
            ${message}
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}