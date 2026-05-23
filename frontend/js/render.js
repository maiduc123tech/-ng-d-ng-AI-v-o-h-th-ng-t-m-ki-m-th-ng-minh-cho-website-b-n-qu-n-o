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
        'ao-thun': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80&auto=format&fit=crop',
        'hoodie': 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600&q=80&auto=format&fit=crop',
        'ao-khoac': 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80&auto=format&fit=crop',
        'quan-jean': 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80&auto=format&fit=crop',
        'quan-tay': 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80&auto=format&fit=crop'
    };

    return fallbacks[product.category] || fallbacks['ao-thun'];
}

function renderProducts(products) {
    const grid = document.getElementById('product-grid');
    const emptyState = document.getElementById('emptyState');

    if (!grid) {
        return;
    }

    setProductsCache(products);

    if (emptyState) {
        emptyState.style.display = 'none';
    }

    if (!products || products.length === 0) {
        grid.innerHTML = `
            <div class="empty-search-message">
                <p>Không tìm thấy sản phẩm nào phù hợp với yêu cầu của bạn. Hãy thử một câu lệnh khác nhé! (Ví dụ: Áo hoodie đen dưới 500k)</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = products.map(function (product) {
        const brandText = product.brand ? product.brand : 'LUMA';
        const ratingValue = product.rating != null ? Number(product.rating).toFixed(1) : '5.0';
        const soldValue = product.sold != null ? product.sold : 0;
        const imageSrc = getProductImageSrc(product);
        const categoryLabel = formatCategoryLabel(product.category);
        const safeName = escapeHtml(product.name);
        const safeBrand = escapeHtml(brandText);
        const safeImageSrc = escapeHtml(imageSrc);
        const safeCategory = escapeHtml(categoryLabel);
        const productUrl = 'product.html?id=' + product.id;
        const favActiveClass = isFavorite(product.id) ? ' active' : '';

        return `
            <article class="product-card">
                <div class="card-image">
                    <button type="button" class="card-fav-btn${favActiveClass}" data-id="${product.id}" aria-label="Yêu thích">❤️</button>
                    <a href="${productUrl}" class="card-image-link">
                        <img src="${safeImageSrc}" alt="${safeName}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80&auto=format&fit=crop'" />
                    </a>
                </div>
                <div class="card-info">
                    <p class="card-category">${safeCategory}</p>
                    <a href="${productUrl}" class="card-name-link">
                        <h3 class="card-name">${safeName}</h3>
                    </a>
                    <p class="card-brand">${safeBrand}</p>
                    <div class="card-meta">
                        <span class="card-price">${formatPriceVnd(product.price)}</span>
                        <span class="card-rating">⭐ ${ratingValue}</span>
                    </div>
                    <p class="card-sold">Đã bán: ${soldValue}</p>
                    <button type="button" class="card-add-btn" data-id="${product.id}">Thêm vào giỏ hàng</button>
                </div>
            </article>
        `;
    }).join('');

    refreshFavoriteButtons();
}
