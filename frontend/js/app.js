async function loadInitialProducts() {
    await loadAndRenderProducts(
        function () { return fetchAllProducts(); },
        'Đang tải sản phẩm...',
        'Sản phẩm nổi bật',
        ''
    );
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

document.addEventListener('DOMContentLoaded', function () {
    initSearchEvents();
    initNavbarScroll();
    initMobileMenu();
    initBackToTop();
    initHeroSlider();
    loadInitialProducts();
});
