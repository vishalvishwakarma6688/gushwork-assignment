// Responsive HDPE Pipes Webpage - JavaScript
// This file contains all interactive functionality

/**
 * StickyHeaderManager Class
 * Manages the visibility of the sticky header based on scroll position
 */
class StickyHeaderManager {
    /**
     * Creates a new StickyHeaderManager instance
     * @param {HTMLElement} headerElement - The sticky header DOM element
     * @param {number} threshold - Scroll position threshold in pixels (optional, defaults to viewport height)
     */
    constructor(headerElement, threshold = null) {
        this.headerElement = headerElement;
        this.threshold = threshold || window.innerHeight;
        this.isVisible = false;
        this.lastScrollPosition = 0;
        this.ticking = false;
    }

    /**
     * Initializes the sticky header manager
     * Sets up scroll event listener with throttling for 60fps performance
     */
    init() {
        // Calculate threshold if not provided (use viewport height)
        if (this.threshold === window.innerHeight) {
            this.threshold = window.innerHeight;
        }

        // Add throttled scroll event listener
        window.addEventListener('scroll', () => {
            this.lastScrollPosition = window.scrollY;

            if (!this.ticking) {
                window.requestAnimationFrame(() => {
                    this.handleScroll();
                    this.ticking = false;
                });

                this.ticking = true;
            }
        });

        // Initial check
        this.handleScroll();
    }

    /**
     * Handles scroll events and updates header visibility
     * Called on scroll with throttling (16ms for 60fps)
     */
    handleScroll() {
        const scrollPosition = window.scrollY;

        // Show header when scroll position exceeds threshold
        if (scrollPosition > this.threshold && !this.isVisible) {
            this.show();
        }
        // Hide header when scrolling back above threshold
        else if (scrollPosition <= this.threshold && this.isVisible) {
            this.hide();
        }
    }

    /**
     * Shows the sticky header with smooth transition
     */
    show() {
        this.headerElement.classList.add('sticky-header--visible');
        this.isVisible = true;
    }

    /**
     * Hides the sticky header with smooth transition
     */
    hide() {
        this.headerElement.classList.remove('sticky-header--visible');
        this.isVisible = false;
    }
}

/**
 * CarouselManager Class
 * Manages the image carousel navigation and state
 */
class CarouselManager {
    /**
     * Creates a new CarouselManager instance
     * @param {HTMLElement} carouselElement - The carousel DOM element
     * @param {Array} images - Array of image objects with src and alt properties
     */
    constructor(carouselElement, images) {
        this.carouselElement = carouselElement;
        this.images = images;
        this.currentIndex = 0;
        this.totalImages = images.length;
        this.isTransitioning = false;

        // Get DOM elements
        this.mainImage = carouselElement.querySelector('.carousel__image');
        this.leftArrow = carouselElement.querySelector('.carousel__arrow--left');
        this.rightArrow = carouselElement.querySelector('.carousel__arrow--right');
        this.thumbnails = carouselElement.querySelectorAll('.carousel__thumbnail');
    }

    /**
     * Initializes the carousel manager
     * Sets up event listeners and initial state
     */
    init() {
        // Set up arrow button event listeners
        this.leftArrow.addEventListener('click', () => this.previousImage());
        this.rightArrow.addEventListener('click', () => this.nextImage());

        // Set up thumbnail event listeners
        this.thumbnails.forEach((thumbnail, index) => {
            thumbnail.addEventListener('click', () => this.goToImage(index));
        });

        // Set initial image
        this.updateDisplay();
    }

    /**
     * Advances to the next image in the carousel
     * Wraps to first image if at the end
     */
    nextImage() {
        if (this.isTransitioning) return;

        this.currentIndex = (this.currentIndex + 1) % this.totalImages;
        this.updateDisplay();
    }

    /**
     * Goes to the previous image in the carousel
     * Wraps to last image if at the beginning
     */
    previousImage() {
        if (this.isTransitioning) return;

        this.currentIndex = (this.currentIndex - 1 + this.totalImages) % this.totalImages;
        this.updateDisplay();
    }

    /**
     * Navigates to a specific image by index
     * @param {number} index - The index of the image to display (0-based)
     */
    goToImage(index) {
        // Validate index
        if (index < 0 || index >= this.totalImages) {
            console.warn(`Invalid carousel index: ${index}`);
            return;
        }

        if (this.isTransitioning) return;

        this.currentIndex = index;
        this.updateDisplay();
    }

    /**
     * Updates the carousel display (main image and thumbnails)
     * Applies transition lock to prevent rapid clicking
     */
    updateDisplay() {
        // Set transition lock
        this.isTransitioning = true;

        // Update main image with fade effect
        this.mainImage.style.opacity = '0';

        setTimeout(() => {
            const currentImage = this.images[this.currentIndex];
            this.mainImage.src = currentImage.src;
            this.mainImage.alt = currentImage.alt;
            this.mainImage.style.opacity = '1';
        }, 200);

        // Update thumbnails
        this.updateThumbnails();

        // Release transition lock after animation completes
        setTimeout(() => {
            this.isTransitioning = false;
        }, 400);
    }

    /**
     * Updates the active state of thumbnail buttons
     * Adds active class to current thumbnail, removes from others
     */
    updateThumbnails() {
        this.thumbnails.forEach((thumbnail, index) => {
            if (index === this.currentIndex) {
                thumbnail.classList.add('carousel__thumbnail--active');
            } else {
                thumbnail.classList.remove('carousel__thumbnail--active');
            }
        });
    }
}

/**
 * ZoomHandler Class
 * Manages the image zoom preview functionality
 */
class ZoomHandler {
    /**
     * Creates a new ZoomHandler instance
     * @param {HTMLElement} imageElement - The image element to zoom
     * @param {number} zoomFactor - Magnification level (default 2.5x)
     */
    constructor(imageElement, zoomFactor = 2.5) {
        this.imageElement = imageElement;
        this.zoomFactor = zoomFactor;
        this.isActive = false;
        this.imageRect = null;

        // Get or create zoom preview element
        this.previewElement = imageElement.parentElement.querySelector('.zoom-container__preview');
    }

    /**
     * Initializes the zoom handler
     * Sets up event listeners for mouse interactions
     */
    init() {
        if (!this.previewElement) return;

        // Mouse enter - show zoom preview
        this.imageElement.addEventListener('mouseenter', () => this.handleMouseEnter());

        // Mouse move - update zoom position
        this.imageElement.addEventListener('mousemove', (event) => this.handleMouseMove(event));

        // Mouse leave - hide zoom preview
        this.imageElement.addEventListener('mouseleave', () => this.handleMouseLeave());
    }

    /**
     * Handles mouse enter event
     * Shows the zoom preview and caches image dimensions
     */
    handleMouseEnter() {
        this.isActive = true;
        this.imageRect = this.imageElement.getBoundingClientRect();
        this.previewElement.style.backgroundImage = `url(${this.imageElement.src})`;
        this.previewElement.classList.add('zoom-container__preview--visible');
    }

    /**
     * Handles mouse move event
     * Updates the zoom preview position based on cursor location
     * @param {MouseEvent} event - The mouse move event
     */
    handleMouseMove(event) {
        if (!this.isActive) return;

        const position = this.calculateZoomPosition(event.clientX, event.clientY);
        this.updatePreview(position);
    }

    /**
     * Handles mouse leave event
     * Hides the zoom preview
     */
    handleMouseLeave() {
        this.isActive = false;
        this.previewElement.classList.remove('zoom-container__preview--visible');
    }

    /**
     * Calculates the zoom position as a percentage
     * @param {number} cursorX - Cursor X coordinate
     * @param {number} cursorY - Cursor Y coordinate
     * @returns {Object} Object with xPercent and yPercent properties
     */
    calculateZoomPosition(cursorX, cursorY) {
        const rect = this.imageRect;

        // Calculate position relative to image
        const x = Math.max(0, Math.min(cursorX - rect.left, rect.width));
        const y = Math.max(0, Math.min(cursorY - rect.top, rect.height));

        // Convert to percentage
        const xPercent = (x / rect.width) * 100;
        const yPercent = (y / rect.height) * 100;

        return { xPercent, yPercent };
    }

    /**
     * Updates the zoom preview background position
     * @param {Object} position - Object with xPercent and yPercent properties
     */
    updatePreview(position) {
        this.previewElement.style.backgroundPosition =
            `${position.xPercent}% ${position.yPercent}%`;
    }
}

/**
 * Initialize all components when DOM is fully loaded
 */
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Sticky Header
    const stickyHeaderElement = document.getElementById('stickyHeader');
    if (stickyHeaderElement) {
        const stickyHeaderManager = new StickyHeaderManager(stickyHeaderElement);
        stickyHeaderManager.init();
    }

    // Initialize Carousel
    const carouselElement = document.getElementById('productCarousel');
    if (carouselElement) {
        // Define carousel images
        const carouselImages = [
            {
                src: 'assets/images/logos/banner.jpg',
                alt: 'HDPE Pipe - Front View'
            },
            {
                src: 'assets/images/logos/banner.jpg',
                alt: 'HDPE Pipe - Side View'
            },
            {
                src: 'assets/images/logos/banner.jpg',
                alt: 'HDPE Pipe - Detail View'
            },
            {
                src: 'assets/images/logos/banner.jpg',
                alt: 'HDPE Pipe - Installation View'
            },
            {
                src: 'assets/images/logos/banner.jpg',
                alt: 'HDPE Pipe - Cross Section'
            },
            {
                src: 'assets/images/logos/banner.jpg',
                alt: 'HDPE Pipe - Quality Testing'
            }
        ];

        const carouselManager = new CarouselManager(carouselElement, carouselImages);
        carouselManager.init();
    }

    // Initialize Zoom Handler
    const zoomImage = document.querySelector('.zoom-container__image');
    if (zoomImage) {
        const zoomHandler = new ZoomHandler(zoomImage, 2.5);
        zoomHandler.init();
    }

    // Initialize FAQ Accordion
    initializeFAQAccordion();
});

/**
 * Initialize FAQ Accordion functionality
 * Handles opening and closing of FAQ items
 */
function initializeFAQAccordion() {
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const faqItem = question.parentElement;
            const isActive = faqItem.classList.contains('faq-item--active');

            // Close all FAQ items
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('faq-item--active');
                item.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
            });

            // If the clicked item was not active, open it
            if (!isActive) {
                faqItem.classList.add('faq-item--active');
                question.setAttribute('aria-expanded', 'true');
            }
        });
    });
}

/**
 * ApplicationsCarousel Class
 * Manages the applications carousel navigation
 */
class ApplicationsCarousel {
    constructor(carouselElement) {
        this.carouselElement = carouselElement;
        this.track = carouselElement.querySelector('.applications-carousel__track');
        this.cards = carouselElement.querySelectorAll('.application-card');
        this.prevBtn = document.getElementById('appPrevBtn');
        this.nextBtn = document.getElementById('appNextBtn');
        this.currentIndex = 0;
        this.cardWidth = 0;
        this.cardsPerView = 3;
        this.totalCards = this.cards.length;
    }

    init() {
        this.calculateDimensions();
        this.updateCarousel();

        // Add event listeners
        this.prevBtn.addEventListener('click', () => this.prev());
        this.nextBtn.addEventListener('click', () => this.next());

        // Recalculate on window resize
        window.addEventListener('resize', () => {
            this.calculateDimensions();
            this.updateCarousel();
        });
    }

    calculateDimensions() {
        if (this.cards.length === 0) return;

        const firstCard = this.cards[0];
        const cardStyle = window.getComputedStyle(firstCard);
        const cardMargin = parseInt(cardStyle.marginRight) || 0;
        this.cardWidth = firstCard.offsetWidth + cardMargin;

        // Determine cards per view based on viewport width
        const viewportWidth = window.innerWidth;
        if (viewportWidth < 800) {
            this.cardsPerView = 1;
        } else if (viewportWidth < 1080) {
            this.cardsPerView = 2;
        } else {
            this.cardsPerView = 3;
        }
    }

    next() {
        const maxIndex = Math.max(0, this.totalCards - this.cardsPerView);
        if (this.currentIndex < maxIndex) {
            this.currentIndex++;
            this.updateCarousel();
        }
    }

    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.updateCarousel();
        }
    }

    updateCarousel() {
        const translateX = -(this.currentIndex * this.cardWidth);
        this.track.style.transform = `translateX(${translateX}px)`;

        // Update button states
        this.prevBtn.disabled = this.currentIndex === 0;
        this.nextBtn.disabled = this.currentIndex >= this.totalCards - this.cardsPerView;

        // Add visual feedback for disabled buttons
        if (this.prevBtn.disabled) {
            this.prevBtn.style.opacity = '0.5';
            this.prevBtn.style.cursor = 'not-allowed';
        } else {
            this.prevBtn.style.opacity = '1';
            this.prevBtn.style.cursor = 'pointer';
        }

        if (this.nextBtn.disabled) {
            this.nextBtn.style.opacity = '0.5';
            this.nextBtn.style.cursor = 'not-allowed';
        } else {
            this.nextBtn.style.opacity = '1';
            this.nextBtn.style.cursor = 'pointer';
        }
    }
}

// Initialize Applications Carousel
const applicationsCarouselElement = document.getElementById('applicationsCarousel');
if (applicationsCarouselElement) {
    const applicationsCarousel = new ApplicationsCarousel(applicationsCarouselElement);
    applicationsCarousel.init();
}

/**
 * Initialize Manufacturing Process Tabs
 * Handles tab switching functionality
 */
function initializeProcessTabs() {
    const tabs = document.querySelectorAll('.process-tab');
    const panels = document.querySelectorAll('.process-panel');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.getAttribute('data-tab');

            // Remove active class from all tabs and panels
            tabs.forEach(t => t.classList.remove('process-tab--active'));
            panels.forEach(p => p.classList.remove('process-panel--active'));

            // Add active class to clicked tab and corresponding panel
            tab.classList.add('process-tab--active');
            const activePanel = document.querySelector(`[data-panel="${tabName}"]`);
            if (activePanel) {
                activePanel.classList.add('process-panel--active');
            }
        });
    });
}

// Initialize Process Tabs
initializeProcessTabs();

/**
 * ProcessImageCarousel Class
 * Manages image carousel navigation within manufacturing process panels
 */
class ProcessImageCarousel {
    constructor(carouselElement) {
        this.carouselElement = carouselElement;
        this.images = [
            'assets/images/logos/banner.jpg',
            'assets/images/logos/banner.jpg',
            'assets/images/logos/banner.jpg'
        ];
        this.currentIndex = 0;
        this.totalImages = this.images.length;

        this.imageElement = carouselElement.querySelector('.process-image');
        this.prevBtn = carouselElement.querySelector('.image-nav--prev');
        this.nextBtn = carouselElement.querySelector('.image-nav--next');
    }

    init() {
        if (!this.prevBtn || !this.nextBtn || !this.imageElement) return;

        this.prevBtn.addEventListener('click', () => this.previousImage());
        this.nextBtn.addEventListener('click', () => this.nextImage());
    }

    nextImage() {
        this.currentIndex = (this.currentIndex + 1) % this.totalImages;
        this.updateImage();
    }

    previousImage() {
        this.currentIndex = (this.currentIndex - 1 + this.totalImages) % this.totalImages;
        this.updateImage();
    }

    updateImage() {
        this.imageElement.style.opacity = '0';
        setTimeout(() => {
            this.imageElement.src = this.images[this.currentIndex];
            this.imageElement.style.opacity = '1';
        }, 200);
    }
}

// Initialize Process Image Carousels
document.addEventListener('DOMContentLoaded', () => {
    const processCarousels = document.querySelectorAll('[data-carousel]');
    processCarousels.forEach(carousel => {
        const processCarousel = new ProcessImageCarousel(carousel);
        processCarousel.init();
    });
});

/**
 * TestimonialsCarousel Class
 * Manages the testimonials carousel with dot navigation
 */
class TestimonialsCarousel {
    constructor(carouselElement) {
        this.carouselElement = carouselElement;
        this.track = carouselElement.querySelector('.testimonials-carousel__track');
        this.cards = carouselElement.querySelectorAll('.testimonial-card');
        this.dots = document.querySelectorAll('.carousel-dot');
        this.currentIndex = 0;
        this.totalCards = this.cards.length;
        this.cardsPerView = 3;
        this.autoPlayInterval = null;
        this.autoPlayDelay = 5000; // 5 seconds
    }

    init() {
        this.calculateCardsPerView();
        this.updateCarousel();
        this.setupDotNavigation();
        this.startAutoPlay();

        // Recalculate on window resize
        window.addEventListener('resize', () => {
            this.calculateCardsPerView();
            this.updateCarousel();
        });

        // Pause autoplay on hover
        this.carouselElement.addEventListener('mouseenter', () => this.stopAutoPlay());
        this.carouselElement.addEventListener('mouseleave', () => this.startAutoPlay());
    }

    calculateCardsPerView() {
        const viewportWidth = window.innerWidth;
        if (viewportWidth < 800) {
            this.cardsPerView = 1;
        } else if (viewportWidth < 1080) {
            this.cardsPerView = 2;
        } else {
            this.cardsPerView = 3;
        }
    }

    setupDotNavigation() {
        this.dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                this.goToSlide(index);
                this.stopAutoPlay();
                this.startAutoPlay();
            });
        });
    }

    goToSlide(index) {
        const maxIndex = Math.max(0, this.totalCards - this.cardsPerView);
        this.currentIndex = Math.min(index, maxIndex);
        this.updateCarousel();
    }

    next() {
        const maxIndex = Math.max(0, this.totalCards - this.cardsPerView);
        if (this.currentIndex < maxIndex) {
            this.currentIndex++;
        } else {
            this.currentIndex = 0; // Loop back to start
        }
        this.updateCarousel();
    }

    updateCarousel() {
        if (this.cards.length === 0) return;

        const firstCard = this.cards[0];
        const cardStyle = window.getComputedStyle(firstCard);
        const cardMargin = parseInt(cardStyle.marginRight) || 0;
        const cardWidth = firstCard.offsetWidth + cardMargin;

        const translateX = -(this.currentIndex * cardWidth);
        this.track.style.transform = `translateX(${translateX}px)`;

        // Update dots
        this.updateDots();
    }

    updateDots() {
        this.dots.forEach((dot, index) => {
            if (index === this.currentIndex) {
                dot.classList.add('carousel-dot--active');
            } else {
                dot.classList.remove('carousel-dot--active');
            }
        });
    }

    startAutoPlay() {
        this.stopAutoPlay(); // Clear any existing interval
        this.autoPlayInterval = setInterval(() => {
            this.next();
        }, this.autoPlayDelay);
    }

    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }
}

// Initialize Testimonials Carousel
document.addEventListener('DOMContentLoaded', () => {
    const testimonialsCarouselElement = document.getElementById('testimonialsCarousel');
    if (testimonialsCarouselElement) {
        const testimonialsCarousel = new TestimonialsCarousel(testimonialsCarouselElement);
        testimonialsCarousel.init();
    }
});

