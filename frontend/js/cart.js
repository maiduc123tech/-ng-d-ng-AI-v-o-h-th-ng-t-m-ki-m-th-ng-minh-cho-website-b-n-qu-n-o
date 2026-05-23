const CART_STORAGE_KEY = 'luma_cart';
const FAVORITES_STORAGE_KEY = 'luma_favorites';

let productsCache = {};

function formatCartPrice(price) {
    return Number(price).toLocaleString('vi-VN') + 'đ';
}

function getCart() {
    try {
        const raw = localStorage.getItem(CART_STORAGE_KEY);
        if (!raw) {
            return [];
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function getFavorites() {
    try {
        const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
        if (!raw) {
            return [];
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return [];
    }
}

function saveFavorites(favorites) {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
}

function setProductsCache(products) {
    productsCache = {};
    if (!products) {
        return;
    }
    products.forEach(function (product) {
        productsCache[product.id] = product;
    });
}

function getCartItemCount() {
    const cart = getCart();
    return cart.reduce(function (total, item) {
        return total + item.quantity;
    }, 0);
}

function calculateTotal() {
    const cart = getCart();
    return cart.reduce(function (total, item) {
        return total + Number(item.price) * Number(item.quantity);
    }, 0);
}

function addToCart(product, quantity) {
    if (!product || product.id == null) {
        return;
    }

    const addQty = quantity && quantity > 0 ? quantity : 1;
    const cart = getCart();
    const productId = Number(product.id);
    const existing = cart.find(function (item) {
        return Number(item.id) === productId;
    });

    if (existing) {
        existing.quantity += addQty;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            image: product.image,
            brand: product.brand || 'LUMA',
            size: product.selectedSize || '',
            quantity: addQty
        });
    }

    saveCart(cart);
    updateCartUI();
}

function updateQuantity(productId, delta) {
    const cart = getCart();
    const targetId = Number(productId);
    const item = cart.find(function (entry) {
        return Number(entry.id) === targetId;
    });

    if (!item) {
        return;
    }

    item.quantity += delta;

    if (item.quantity <= 0) {
        removeFromCart(targetId);
        return;
    }

    saveCart(cart);
    updateCartUI();
}

function removeFromCart(productId) {
    const targetId = Number(productId);
    const cart = getCart().filter(function (item) {
        return Number(item.id) !== targetId;
    });
    saveCart(cart);
    updateCartUI();
}

function isFavorite(productId) {
    const favorites = getFavorites();
    return favorites.some(function (item) {
        return Number(item.id) === Number(productId);
    });
}

function toggleFavorite(productId, product) {
    const favorites = getFavorites();
    const targetId = Number(productId);
    const index = favorites.findIndex(function (item) {
        return Number(item.id) === targetId;
    });

    if (index >= 0) {
        favorites.splice(index, 1);
    } else if (product) {
        favorites.push({
            id: targetId,
            name: product.name,
            price: product.price,
            image: product.image,
            brand: product.brand || 'LUMA'
        });
    }

    saveFavorites(favorites);
    updateNavBadges();
    refreshFavoriteButtons();
}

function updateNavBadges() {
    const cartBadge = document.getElementById('cart-badge');
    const favoriteBadge = document.getElementById('favorite-badge');

    if (cartBadge) {
        const count = getCartItemCount();
        cartBadge.textContent = String(count);
        cartBadge.style.display = count > 0 ? 'flex' : 'none';
    }

    if (favoriteBadge) {
        const favCount = getFavorites().length;
        favoriteBadge.textContent = String(favCount);
        favoriteBadge.style.display = favCount > 0 ? 'flex' : 'none';
    }
}

function openCartSidebar() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    if (sidebar) {
        sidebar.classList.add('open');
    }
    if (overlay) {
        overlay.classList.add('open');
    }
    document.body.style.overflow = 'hidden';
}

function closeCartSidebar() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    if (sidebar) {
        sidebar.classList.remove('open');
    }
    if (overlay) {
        overlay.classList.remove('open');
    }
    document.body.style.overflow = '';
}

function renderCartSidebar() {
    const cartItemsEl = document.getElementById('cart-items');
    const cartTotalEl = document.getElementById('cart-total');

    if (!cartItemsEl || !cartTotalEl) {
        return;
    }

    const cart = getCart();

    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p class="cart-empty">Giỏ hàng của bạn đang trống.</p>';
        cartTotalEl.textContent = 'Tổng tiền: 0đ';
        return;
    }

    cartItemsEl.innerHTML = cart.map(function (item) {
        const imageSrc = item.image && item.image.startsWith('http') ? item.image : 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&q=80&auto=format&fit=crop';
        const sizeLabel = item.size ? '<span class="cart-item-size">Size: ' + item.size + '</span>' : '';

        return `
            <div class="cart-item" data-id="${item.id}">
                <img class="cart-item-img" src="${imageSrc}" alt="${item.name}" />
                <div class="cart-item-info">
                    <p class="cart-item-name">${item.name}</p>
                    <p class="cart-item-price">${formatCartPrice(item.price)}</p>
                    ${sizeLabel}
                    <div class="cart-item-actions">
                        <button type="button" class="cart-qty-btn" data-action="decrease" data-id="${item.id}">−</button>
                        <span class="cart-item-qty">${item.quantity}</span>
                        <button type="button" class="cart-qty-btn" data-action="increase" data-id="${item.id}">+</button>
                        <button type="button" class="cart-remove-btn" data-action="remove" data-id="${item.id}">Xóa</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    cartTotalEl.textContent = 'Tổng tiền: ' + formatCartPrice(calculateTotal());
}

function updateCartUI() {
    renderCartSidebar();
    updateNavBadges();
}

function refreshFavoriteButtons() {
    const buttons = document.querySelectorAll('.card-fav-btn');
    buttons.forEach(function (btn) {
        const productId = Number(btn.dataset.id);
        if (isFavorite(productId)) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

function initCartUI() {
    const cartBtn = document.getElementById('cart-btn');
    const cartClose = document.getElementById('cart-close');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartItemsEl = document.getElementById('cart-items');

    if (cartBtn) {
        cartBtn.addEventListener('click', function () {
            openCartSidebar();
            renderCartSidebar();
        });
    }

    if (cartClose) {
        cartClose.addEventListener('click', closeCartSidebar);
    }

    if (cartOverlay) {
        cartOverlay.addEventListener('click', closeCartSidebar);
    }

    if (cartItemsEl) {
        cartItemsEl.addEventListener('click', function (event) {
            const target = event.target.closest('[data-action]');
            if (!target) {
                return;
            }

            const productId = target.dataset.id;
            const action = target.dataset.action;

            if (action === 'increase') {
                updateQuantity(productId, 1);
            } else if (action === 'decrease') {
                updateQuantity(productId, -1);
            } else if (action === 'remove') {
                removeFromCart(productId);
            }
        });
    }

    const productGrid = document.getElementById('product-grid');
    if (productGrid) {
        productGrid.addEventListener('click', function (event) {
            const favBtn = event.target.closest('.card-fav-btn');
            if (favBtn) {
                event.preventDefault();
                event.stopPropagation();
                const productId = Number(favBtn.dataset.id);
                toggleFavorite(productId, productsCache[productId]);
                return;
            }

            const addBtn = event.target.closest('.card-add-btn');
            if (addBtn) {
                event.preventDefault();
                event.stopPropagation();
                const productId = Number(addBtn.dataset.id);
                const product = productsCache[productId];
                if (product) {
                    addToCart(product, 1);
                    openCartSidebar();
                }
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('cart-sidebar')) {
        initCartUI();
        updateCartUI();
    }
});
