function initAboutNewsletter() {
    const form = document.getElementById('newsletter-form');
    const messageEl = document.getElementById('newsletter-message');

    if (!form) {
        return;
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();

        const emailInput = document.getElementById('newsletter-email');
        const email = emailInput ? emailInput.value.trim() : '';

        if (!email) {
            if (messageEl) {
                messageEl.textContent = 'Vui lòng nhập địa chỉ email của bạn.';
                messageEl.className = 'newsletter-message error';
            }
            return;
        }

        if (messageEl) {
            messageEl.textContent = 'Cảm ơn bạn! LUMA sẽ gửi bản tin thời trang đến ' + email + ' sớm nhất.';
            messageEl.className = 'newsletter-message success';
        }

        form.reset();
    });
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
    initNavbarScroll();
    initMobileMenu();
    initBackToTop();
    initAboutNewsletter();
});
