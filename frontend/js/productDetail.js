let currentProduct = null;
let selectedSize = '';

function formatPriceVnd(price) {
    return Number(price).toLocaleString('vi-VN') + 'đ';
}

function formatCategoryLabel(category) {
    const labels = {
        'ao-thun': 'Áo thun',
        'hoodie': 'Hoodie',
        'ao-khoac': 'Áo khoác',
        'quan-jean': 'Quần jean',
        'quan-tay': 'Quần tây'
    };
    return labels[category] || category;
}

function capitalizeFirst(text) {
    const str = String(text || '').trim();
    if (!str) {
        return '';
    }
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatDisplayLabel(text) {
    const str = String(text || '').trim();
    if (!str) {
        return '';
    }
    return str.split('-').map(function (part) {
        return capitalizeFirst(part);
    }).join('-');
}

function escapeHtml(text) {
    if (text == null) {
        return '';
    }
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getProductImageSrc(product) {
    const imageUrl = product && product.image ? String(product.image).trim() : '';

    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
        return imageUrl;
    }

    const fallbacks = {
        'ao-thun': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80&auto=format&fit=crop',
        'hoodie': 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=800&q=80&auto=format&fit=crop',
        'ao-khoac': 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80&auto=format&fit=crop',
        'quan-jean': 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80&auto=format&fit=crop',
        'quan-tay': 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&q=80&auto=format&fit=crop'
    };

    return fallbacks[product.category] || fallbacks['ao-thun'];
}

function parseSizeOptions(sizeString) {
    if (!sizeString) {
        return ['S', 'M', 'L', 'XL'];
    }

    const sizes = String(sizeString)
        .split(',')
        .map(function (s) { return s.trim(); })
        .filter(function (s) { return s.length > 0; });

    if (sizes.length === 0) {
        return ['S', 'M', 'L', 'XL'];
    }

    const standardSizes = ['S', 'M', 'L', 'XL'];
    const hasStandard = sizes.some(function (s) {
        return standardSizes.indexOf(s.toUpperCase()) >= 0;
    });

    if (hasStandard) {
        return sizes.filter(function (s) {
            return standardSizes.indexOf(s.toUpperCase()) >= 0;
        }).map(function (s) { return s.toUpperCase(); });
    }

    return sizes;
}

function renderProductDetail(product) {
    const container = document.getElementById('product-detail');
    if (!container) {
        return;
    }

    const imageSrc = getProductImageSrc(product);
    const sizes = parseSizeOptions(product.size);
    selectedSize = sizes[0] || 'M';

    const sizeButtonsHtml = sizes.map(function (size) {
        const activeClass = size === selectedSize ? ' active' : '';
        return '<button type="button" class="size-btn' + activeClass + '" data-size="' + size + '">' + size + '</button>';
    }).join('');

    const ratingValue = product.rating != null ? Number(product.rating).toFixed(1) : '5.0';
    const soldValue = product.sold != null ? product.sold : 0;
    const brandText = product.brand || 'LUMA';
    const materialText = formatDisplayLabel(product.material || 'Đang cập nhật');
    const colorText = formatDisplayLabel(product.color || '');

    const safeName = escapeHtml(product.name);
    const safeBrand = escapeHtml(brandText);
    const safeMaterial = escapeHtml(materialText);
    const safeColor = escapeHtml(colorText);
    const safeImageSrc = escapeHtml(imageSrc);
    const safeCategory = escapeHtml(formatCategoryLabel(product.category));

    container.innerHTML = `
        <div class="product-detail-grid">
            <div class="product-detail-image">
                <img src="${safeImageSrc}" alt="${safeName}" onerror="this.src='https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80&auto=format&fit=crop'" />
            </div>
            <div class="product-detail-info">
                <a href="index.html" class="product-detail-back">← Quay lại cửa hàng</a>
                <p class="product-detail-category">${safeCategory}</p>
                <h1 class="product-detail-name">${safeName}</h1>
                <p class="product-detail-brand">Thương hiệu: <strong>${safeBrand}</strong></p>
                <p class="product-detail-price">${formatPriceVnd(product.price)}</p>
                <p class="product-detail-rating">⭐ ${ratingValue} / 5.0</p>
                <p class="product-detail-sold">Đã bán: ${soldValue} sản phẩm</p>
                <p class="product-detail-material">Chất liệu: <strong>${safeMaterial}</strong></p>
                <p class="product-detail-color">Màu sắc: <strong>${safeColor}</strong></p>
                <div class="product-detail-sizes">
                    <p class="size-label">Chọn size:</p>
                    <div class="size-options" id="size-options">
                        ${sizeButtonsHtml}
                    </div>
                </div>
                <button type="button" class="product-detail-add-btn" id="detail-add-cart">THÊM VÀO GIỎ HÀNG</button>
            </div>
        </div>
    `;

    document.title = product.name + ' — LUMA';

    const sizeOptions = document.getElementById('size-options');
    if (sizeOptions) {
        sizeOptions.addEventListener('click', function (event) {
            const btn = event.target.closest('.size-btn');
            if (!btn) {
                return;
            }
            selectedSize = btn.dataset.size;
            sizeOptions.querySelectorAll('.size-btn').forEach(function (b) {
                b.classList.remove('active');
            });
            btn.classList.add('active');
        });
    }

    const addBtn = document.getElementById('detail-add-cart');
    if (addBtn) {
        addBtn.addEventListener('click', function () {
            const productWithSize = Object.assign({}, product, { selectedSize: selectedSize });
            addToCart(productWithSize, 1);
            openCartSidebar();
        });
    }
}

function showProductError(message) {
    const container = document.getElementById('product-detail');
    if (container) {
        container.innerHTML = `
            <div class="product-detail-error">
                <p>${escapeHtml(message)}</p>
                <a href="index.html" class="about-back-btn">← Quay lại trang chủ</a>
            </div>
        `;
    }
}

function initNavbarScroll() {
    window.addEventListener('scroll', function () {
        const navbar = document.getElementById('navbar');
        if (!navbar) {
            return;
        }
        if (window.scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }, { passive: true });
}

function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');

    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', function () {
            mobileMenu.classList.toggle('open');
        });
    }
}

document.addEventListener('DOMContentLoaded', async function () {
    initNavbarScroll();
    initMobileMenu();

    if (document.getElementById('cart-sidebar')) {
        initCartUI();
        updateCartUI();
    }

    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');

    if (!productId) {
        showProductError('Không tìm thấy ID sản phẩm trong đường dẫn.');
        return;
    }

    const product = await fetchProductById(productId);

    if (!product) {
        showProductError('Không tìm thấy sản phẩm. Vui lòng quay lại trang chủ.');
        return;
    }

    currentProduct = product;
    renderProductDetail(product);
});
