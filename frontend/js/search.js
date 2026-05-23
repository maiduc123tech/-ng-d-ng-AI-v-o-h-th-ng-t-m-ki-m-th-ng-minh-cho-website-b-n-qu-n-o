let isSearching = false;

function showLoadingState(message) {
    const grid = document.getElementById('product-grid');
    if (grid) {
        grid.innerHTML = '<div class="search-loading">' + message + '</div>';
    }
}

function updateSearchResultUI(question, products, sectionLabel) {
    const sectionTitle = document.getElementById('sectionTitle');
    const resultInfo = document.getElementById('resultInfo');

    if (sectionTitle) {
        sectionTitle.textContent = sectionLabel || 'Kết quả tìm kiếm';
    }

    if (resultInfo) {
        if (question === '') {
            if (products.length > 0) {
                resultInfo.innerHTML = 'Hiển thị <strong>' + products.length + '</strong> sản phẩm';
            } else {
                resultInfo.innerHTML = '';
            }
        } else if (products.length > 0) {
            resultInfo.innerHTML = 'Tìm thấy <strong>' + products.length + '</strong> sản phẩm cho <span class="result-query">"' + question + '"</span>';
        } else {
            resultInfo.innerHTML = 'Không có kết quả cho <span class="result-query">"' + question + '"</span>';
        }
    }
}

function resolveProductsFromResult(result) {
    if (isApiErrorResult(result)) {
        showApiErrorModal(result.status, result.message);
        return null;
    }

    if (Array.isArray(result)) {
        return result;
    }

    return [];
}

async function loadAndRenderProducts(loadFn, loadingMessage, sectionLabel, resultLabel) {
    if (isSearching) {
        return;
    }

    isSearching = true;
    showLoadingState(loadingMessage);

    const result = await loadFn();
    const products = resolveProductsFromResult(result);

    if (products === null) {
        isSearching = false;
        return;
    }

    renderProducts(products);
    updateSearchResultUI(resultLabel || '', products, sectionLabel);

    const productsSection = document.querySelector('.products-section');
    if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    isSearching = false;
}

async function performSearch() {
    const input = document.getElementById('search-input');
    const question = input ? input.value.trim() : '';

    if (question === '') {
        await loadAndRenderProducts(
            function () { return fetchAllProducts(); },
            'Đang tải toàn bộ sản phẩm...',
            'Sản phẩm nổi bật',
            ''
        );
        return;
    }

    await loadAndRenderProducts(
        function () { return fetchAiSearch(question); },
        'Đang tìm kiếm sản phẩm bằng AI...',
        'Kết quả tìm kiếm',
        question
    );
}

async function performNavFilter(navType) {
    const input = document.getElementById('search-input');
    if (input) {
        input.value = '';
    }

    if (navType === 'collection') {
        await loadAndRenderProducts(
            function () { return fetchAllProducts(); },
            'Đang tải bộ sưu tập...',
            'Bộ sưu tập',
            ''
        );
        return;
    }

    if (navType === 'nam') {
        await loadAndRenderProducts(
            function () { return fetchProductsByGender('nam'); },
            'Đang lọc sản phẩm Nam...',
            'Thời trang Nam',
            'Nam & Unisex'
        );
        return;
    }

    if (navType === 'nu') {
        await loadAndRenderProducts(
            function () { return fetchProductsByGender('nu'); },
            'Đang lọc sản phẩm Nữ...',
            'Thời trang Nữ',
            'Nữ & Unisex'
        );
    }
}

function initNavbarFilters() {
    const navLinks = document.querySelectorAll('[data-nav-filter]');
    navLinks.forEach(function (link) {
        link.addEventListener('click', function (event) {
            event.preventDefault();
            const navType = link.dataset.navFilter;
            performNavFilter(navType);

            const mobileMenu = document.getElementById('mobileMenu');
            if (mobileMenu) {
                mobileMenu.classList.remove('open');
            }
        });
    });
}

function initSearchEvents() {
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');

    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }

    if (searchInput) {
        searchInput.addEventListener('keypress', function (event) {
            if (event.key === 'Enter') {
                performSearch();
            }
        });
    }

    const suggestionTags = document.querySelectorAll('.suggestion-tag');
    suggestionTags.forEach(function (tag) {
        tag.addEventListener('click', function () {
            const input = document.getElementById('search-input');
            const query = tag.dataset.query || tag.textContent.trim();

            if (input) {
                input.value = query;
            }

            performSearch();
        });
    });

    initNavbarFilters();
}
