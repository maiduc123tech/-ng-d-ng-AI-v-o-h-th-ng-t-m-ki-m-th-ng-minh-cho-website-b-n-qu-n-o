function showApiErrorModal(statusCode, errorMessage) {
    const modal = document.getElementById('error-modal');
    const overlay = document.getElementById('error-modal-overlay');
    const titleEl = document.getElementById('error-modal-title');
    const bodyEl = document.getElementById('error-modal-body');

    if (!modal || !titleEl || !bodyEl) {
        return;
    }

    if (statusCode === 503) {
        titleEl.textContent = '503 SERVICE_UNAVAILABLE';
    } else if (statusCode === 429) {
        titleEl.textContent = '429 RESOURCE_EXHAUSTED';
    } else {
        titleEl.textContent = 'Lỗi hệ thống';
    }

    bodyEl.textContent = errorMessage || 'Đã xảy ra lỗi. Vui lòng thử lại sau.';
    modal.classList.add('open');

    if (overlay) {
        overlay.classList.add('open');
    }

    document.body.style.overflow = 'hidden';
}

function hideApiErrorModal() {
    const modal = document.getElementById('error-modal');
    const overlay = document.getElementById('error-modal-overlay');

    if (modal) {
        modal.classList.remove('open');
    }

    if (overlay) {
        overlay.classList.remove('open');
    }

    document.body.style.overflow = '';
}

function initErrorModal() {
    const closeBtn = document.getElementById('error-modal-close');
    const overlay = document.getElementById('error-modal-overlay');

    if (closeBtn) {
        closeBtn.addEventListener('click', function () {
            window.location.href = 'index.html';
        });
    }

    if (overlay) {
        overlay.addEventListener('click', function () {
            window.location.href = 'index.html';
        });
    }
}

document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('error-modal')) {
        initErrorModal();
    }
});
