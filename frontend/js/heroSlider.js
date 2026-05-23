function initHeroSlider() {
    const slidesContainer = document.getElementById('hero-slides');
    const dotsContainer = document.getElementById('hero-dots');
    const prevBtn = document.getElementById('hero-prev');
    const nextBtn = document.getElementById('hero-next');
    const tagEl = document.getElementById('hero-slide-tag');
    const titleEl = document.getElementById('hero-slide-title');

    if (!slidesContainer) {
        return;
    }

    const slides = slidesContainer.querySelectorAll('.hero-slide');
    const totalSlides = slides.length;

    if (totalSlides === 0) {
        return;
    }

    let currentIndex = 0;
    let autoTimer = null;
    const intervalMs = 4000;

    function updateSlideCaption(index) {
        const slide = slides[index];

        if (!slide) {
            return;
        }

        if (tagEl) {
            tagEl.textContent = slide.getAttribute('data-tag') || '';
        }

        if (titleEl) {
            titleEl.textContent = slide.getAttribute('data-title') || '';
        }
    }

    function goToSlide(index) {
        if (index < 0) {
            currentIndex = totalSlides - 1;
        } else if (index >= totalSlides) {
            currentIndex = 0;
        } else {
            currentIndex = index;
        }

        slides.forEach(function (slide, slideIndex) {
            if (slideIndex === currentIndex) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });

        const dots = dotsContainer ? dotsContainer.querySelectorAll('.hero-dot') : [];
        dots.forEach(function (dot, dotIndex) {
            if (dotIndex === currentIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });

        updateSlideCaption(currentIndex);
    }

    function nextSlide() {
        goToSlide(currentIndex + 1);
    }

    function prevSlide() {
        goToSlide(currentIndex - 1);
    }

    function startAutoPlay() {
        stopAutoPlay();
        autoTimer = setInterval(nextSlide, intervalMs);
    }

    function stopAutoPlay() {
        if (autoTimer) {
            clearInterval(autoTimer);
            autoTimer = null;
        }
    }

    if (dotsContainer) {
        dotsContainer.innerHTML = '';
        for (let i = 0; i < totalSlides; i++) {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'hero-dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', 'Chuyển đến slide ' + (i + 1));
            dot.addEventListener('click', function () {
                goToSlide(i);
                startAutoPlay();
            });
            dotsContainer.appendChild(dot);
        }
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', function () {
            prevSlide();
            startAutoPlay();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', function () {
            nextSlide();
            startAutoPlay();
        });
    }

    const heroSection = document.querySelector('.hero-slider');
    if (heroSection) {
        heroSection.addEventListener('mouseenter', stopAutoPlay);
        heroSection.addEventListener('mouseleave', startAutoPlay);
    }

    goToSlide(0);
    startAutoPlay();
}
