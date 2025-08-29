// Enhanced 3D Printing Presentation JavaScript with Fixed Image Galleries

class PresentationController {
    constructor() {
        this.currentSlide = 1;
        this.totalSlides = 16;
        this.slides = document.querySelectorAll('.slide');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.currentSlideSpan = document.getElementById('currentSlide');
        this.totalSlidesSpan = document.getElementById('totalSlides');
        this.isTransitioning = false;
        this.imageObserver = null;
        
        this.init();
    }

    init() {
        // Set initial state
        this.updateSlideCounter();
        this.updateButtonStates();
        
        // Add event listeners
        this.setupEventListeners();
        
        // Initialize first slide animations
        this.triggerSlideAnimations(1);
        
        // Set total slides
        this.totalSlidesSpan.textContent = this.totalSlides;
        
        // Initialize image lazy loading
        this.initImageLazyLoading();
        
        // Add loading states for images
        this.addImageLoadingStates();
        
        // Initialize image galleries after a short delay to ensure DOM is ready
        setTimeout(() => {
            this.initImageGalleries();
        }, 500);
    }

    setupEventListeners() {
        // Button navigation with proper event handling
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.previousSlide();
            });
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.nextSlide();
            });
        }

        // Enhanced keyboard navigation
        document.addEventListener('keydown', (e) => {
            // Prevent default behavior for navigation keys
            if (['ArrowRight', 'ArrowLeft', ' ', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) {
                e.preventDefault();
            }
            
            switch(e.key) {
                case 'ArrowRight':
                case ' ': // Space bar
                case 'PageDown':
                    this.nextSlide();
                    break;
                case 'ArrowLeft':
                case 'PageUp':
                    this.previousSlide();
                    break;
                case 'Home':
                    this.goToSlide(1);
                    break;
                case 'End':
                    this.goToSlide(this.totalSlides);
                    break;
                case 'f':
                case 'F':
                    this.toggleFullscreen();
                    break;
                case 'Escape':
                    this.exitFullscreen();
                    break;
            }
        });

        // Enhanced touch/swipe support for mobile
        this.setupTouchEvents();
        
        // Handle window resize
        this.setupResizeHandler();
    }

    setupTouchEvents() {
        let startX = 0;
        let startY = 0;
        let endX = 0;
        let endY = 0;
        let startTime = 0;

        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            startTime = Date.now();
        }, { passive: true });

        document.addEventListener('touchmove', (e) => {
            // Prevent scrolling during horizontal swipes
            const currentX = e.touches[0].clientX;
            const currentY = e.touches[0].clientY;
            const diffX = Math.abs(currentX - startX);
            const diffY = Math.abs(currentY - startY);
            
            if (diffX > diffY && diffX > 20) {
                e.preventDefault();
            }
        }, { passive: false });

        document.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            endY = e.changedTouches[0].clientY;
            const endTime = Date.now();
            this.handleSwipe(startX, startY, endX, endY, endTime - startTime);
        }, { passive: true });
    }

    handleSwipe(startX, startY, endX, endY, duration) {
        const threshold = 50;
        const diffX = startX - endX;
        const diffY = startY - endY;
        const absDiffX = Math.abs(diffX);
        const absDiffY = Math.abs(diffY);

        // Only handle horizontal swipes that are faster than vertical
        if (absDiffX > threshold && absDiffX > absDiffY && duration < 500) {
            if (diffX > 0) {
                // Swipe left - next slide
                this.nextSlide();
            } else {
                // Swipe right - previous slide
                this.previousSlide();
            }
        }
    }

    setupResizeHandler() {
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.handleResize();
            }, 250);
        });
    }

    handleResize() {
        // Refresh animations and layouts on resize
        if (!this.isTransitioning) {
            this.triggerSlideAnimations(this.currentSlide);
        }
        
        // Adjust image gallery layouts
        this.adjustImageGalleries();
    }

    initImageLazyLoading() {
        // Create intersection observer for lazy loading images
        if ('IntersectionObserver' in window) {
            this.imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                        }
                        img.classList.remove('loading');
                        this.imageObserver.unobserve(img);
                    }
                });
            }, { threshold: 0.1 });

            // Observe all images
            document.querySelectorAll('img[data-src]').forEach(img => {
                this.imageObserver.observe(img);
            });
        }
    }

    addImageLoadingStates() {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            img.addEventListener('load', () => {
                img.classList.add('loaded');
            });
            
            img.addEventListener('error', () => {
                img.classList.add('error');
                console.warn('Failed to load image:', img.src);
            });
        });
    }

    initImageGalleries() {
        // Select all images that should be clickable
        const clickableImages = document.querySelectorAll('.gallery-image, .hero-image, .tech-hero, .materials-hero, .benefits-hero, .challenges-hero, .conclusions-hero');
        
        console.log('Initializing image galleries for', clickableImages.length, 'images');
        
        clickableImages.forEach((img, globalIndex) => {
            // Find parent gallery or treat as single image
            const gallery = img.closest('.image-gallery');
            let galleryImages = [img]; // Default to single image
            let imageIndex = 0;
            
            if (gallery) {
                galleryImages = Array.from(gallery.querySelectorAll('.gallery-image'));
                imageIndex = galleryImages.indexOf(img);
            }
            
            // Make image clickable
            img.style.cursor = 'pointer';
            img.setAttribute('tabindex', '0');
            img.setAttribute('role', 'button');
            img.setAttribute('aria-label', `View image ${imageIndex + 1} of ${galleryImages.length} in full size`);
            
            // Add click event
            img.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Image clicked:', img.src);
                this.openImageModal(img, galleryImages, imageIndex);
            });
            
            // Add keyboard navigation for images
            img.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Image activated via keyboard:', img.src);
                    this.openImageModal(img, galleryImages, imageIndex);
                }
            });

            // Add hover effect to indicate clickability
            img.addEventListener('mouseenter', () => {
                img.style.opacity = '0.8';
                img.style.transform = (img.style.transform || '') + ' scale(1.02)';
            });

            img.addEventListener('mouseleave', () => {
                img.style.opacity = '';
                img.style.transform = img.style.transform.replace(' scale(1.02)', '');
            });
        });
    }

    openImageModal(selectedImg, allImages, currentIndex) {
        console.log('Opening modal for image:', selectedImg.src);
        const modal = this.createImageModal(selectedImg, allImages, currentIndex);
        document.body.appendChild(modal);
        
        // Add modal styles
        requestAnimationFrame(() => {
            modal.classList.add('active');
        });
        
        // Focus management
        modal.focus();
    }

    createImageModal(selectedImg, allImages, currentIndex) {
        const modal = document.createElement('div');
        modal.className = 'image-modal';
        modal.setAttribute('tabindex', '-1');
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-label', 'Image viewer');
        
        const hasMultipleImages = allImages.length > 1;
        
        modal.innerHTML = `
            <div class="modal-backdrop"></div>
            <div class="modal-content">
                <button class="modal-close" aria-label="Close modal">&times;</button>
                <div class="modal-image-container">
                    <img src="${selectedImg.src}" alt="${selectedImg.alt || 'Construction and 3D printing image'}" class="modal-image">
                </div>
                ${hasMultipleImages ? `
                    <button class="modal-nav modal-prev" aria-label="Previous image" ${currentIndex === 0 ? 'disabled' : ''}>❮</button>
                    <button class="modal-nav modal-next" aria-label="Next image" ${currentIndex === allImages.length - 1 ? 'disabled' : ''}>❯</button>
                    <div class="modal-indicators">
                        ${allImages.map((_, index) => 
                            `<button class="indicator ${index === currentIndex ? 'active' : ''}" data-index="${index}" aria-label="View image ${index + 1}"></button>`
                        ).join('')}
                    </div>
                    <div class="modal-counter">
                        <span>${currentIndex + 1} / ${allImages.length}</span>
                    </div>
                ` : ''}
            </div>
        `;

        // Add event listeners
        this.setupModalEventListeners(modal, allImages, currentIndex);
        
        return modal;
    }

    setupModalEventListeners(modal, allImages, currentIndex) {
        let current = currentIndex;
        const modalImage = modal.querySelector('.modal-image');
        const indicators = modal.querySelectorAll('.indicator');
        const prevBtn = modal.querySelector('.modal-prev');
        const nextBtn = modal.querySelector('.modal-next');
        const counter = modal.querySelector('.modal-counter span');
        
        // Close modal function
        const closeModal = () => {
            console.log('Closing modal');
            modal.classList.remove('active');
            setTimeout(() => {
                if (document.body.contains(modal)) {
                    document.body.removeChild(modal);
                }
            }, 300);
        };

        // Close modal events
        modal.querySelector('.modal-close').addEventListener('click', closeModal);
        modal.querySelector('.modal-backdrop').addEventListener('click', closeModal);

        // Update image function
        const updateImage = (index) => {
            if (index >= 0 && index < allImages.length) {
                current = index;
                modalImage.src = allImages[current].src;
                modalImage.alt = allImages[current].alt || 'Construction and 3D printing image';
                
                // Update indicators
                indicators.forEach((indicator, i) => {
                    indicator.classList.toggle('active', i === current);
                });
                
                // Update navigation buttons
                if (prevBtn) prevBtn.disabled = current === 0;
                if (nextBtn) nextBtn.disabled = current === allImages.length - 1;
                
                // Update counter
                if (counter) counter.textContent = `${current + 1} / ${allImages.length}`;
                
                console.log('Updated to image', current + 1, 'of', allImages.length);
            }
        };

        // Navigation events
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (current > 0) updateImage(current - 1);
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (current < allImages.length - 1) updateImage(current + 1);
            });
        }

        // Indicators events
        indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => {
                updateImage(index);
            });
        });

        // Keyboard navigation
        modal.addEventListener('keydown', (e) => {
            e.stopPropagation(); // Prevent triggering slide navigation
            switch(e.key) {
                case 'Escape':
                    closeModal();
                    break;
                case 'ArrowLeft':
                    if (current > 0) updateImage(current - 1);
                    break;
                case 'ArrowRight':
                    if (current < allImages.length - 1) updateImage(current + 1);
                    break;
                case 'Home':
                    updateImage(0);
                    break;
                case 'End':
                    updateImage(allImages.length - 1);
                    break;
            }
        });

        // Mouse wheel navigation
        modal.addEventListener('wheel', (e) => {
            e.preventDefault();
            if (e.deltaY > 0 && current < allImages.length - 1) {
                updateImage(current + 1);
            } else if (e.deltaY < 0 && current > 0) {
                updateImage(current - 1);
            }
        });
    }

    adjustImageGalleries() {
        const galleries = document.querySelectorAll('.image-gallery');
        galleries.forEach(gallery => {
            const images = gallery.querySelectorAll('.gallery-image');
            images.forEach(img => {
                // Ensure proper aspect ratios on resize
                img.style.objectFit = 'cover';
            });
        });
    }

    nextSlide() {
        if (this.isTransitioning) return;
        
        if (this.currentSlide < this.totalSlides) {
            this.goToSlide(this.currentSlide + 1);
        }
    }

    previousSlide() {
        if (this.isTransitioning) return;
        
        if (this.currentSlide > 1) {
            this.goToSlide(this.currentSlide - 1);
        }
    }

    goToSlide(slideNumber) {
        if (slideNumber < 1 || slideNumber > this.totalSlides || this.isTransitioning) {
            return;
        }

        this.isTransitioning = true;

        // Remove active class from current slide
        this.slides[this.currentSlide - 1].classList.remove('active');
        this.slides[this.currentSlide - 1].classList.add('prev');

        // Update current slide
        const previousSlide = this.currentSlide;
        this.currentSlide = slideNumber;

        // Add active class to new slide with staggered timing
        setTimeout(() => {
            this.slides.forEach(slide => slide.classList.remove('prev'));
            this.slides[this.currentSlide - 1].classList.add('active');
            
            // Trigger animations for the new slide
            this.triggerSlideAnimations(this.currentSlide);
            
            // Re-initialize galleries for the new slide
            setTimeout(() => {
                this.initImageGalleries();
            }, 500);
            
            // Re-enable transitions
            setTimeout(() => {
                this.isTransitioning = false;
            }, 300);
        }, 100);

        // Update UI
        this.updateSlideCounter();
        this.updateButtonStates();
        
        // Announce slide change for screen readers
        this.announceSlideChange();
        
        // Preload images for next slides
        this.preloadNextSlideImages();
    }

    preloadNextSlideImages() {
        const nextSlideIndex = this.currentSlide % this.totalSlides;
        const nextSlide = this.slides[nextSlideIndex];
        if (nextSlide) {
            const images = nextSlide.querySelectorAll('img[data-src]');
            images.forEach(img => {
                if (img.dataset.src) {
                    const newImg = new Image();
                    newImg.src = img.dataset.src;
                }
            });
        }
    }

    updateSlideCounter() {
        if (this.currentSlideSpan) {
            this.currentSlideSpan.textContent = this.currentSlide;
        }
    }

    updateButtonStates() {
        if (this.prevBtn) {
            this.prevBtn.disabled = this.currentSlide <= 1;
            this.prevBtn.setAttribute('aria-disabled', this.currentSlide <= 1);
        }
        
        if (this.nextBtn) {
            this.nextBtn.disabled = this.currentSlide >= this.totalSlides;
            this.nextBtn.setAttribute('aria-disabled', this.currentSlide >= this.totalSlides);
        }
    }

    announceSlideChange() {
        const announcer = document.getElementById('slide-announcer');
        if (announcer) {
            const slideTitle = this.slides[this.currentSlide - 1].querySelector('h2');
            const title = slideTitle ? slideTitle.textContent : `Slide ${this.currentSlide}`;
            announcer.textContent = `Now viewing: ${title}. Slide ${this.currentSlide} of ${this.totalSlides}`;
        }
    }

    triggerSlideAnimations(slideNumber) {
        const currentSlideElement = this.slides[slideNumber - 1];
        
        // Reset animations by removing and re-adding animation classes
        this.resetAnimations(currentSlideElement);
        
        // Trigger specific animations based on slide type
        setTimeout(() => {
            switch(slideNumber) {
                case 4: // Market Growth slide with animated counters
                    this.animateCounters(currentSlideElement);
                    break;
                case 11: // Economic Impact slide with counters
                    this.animateEconomicCounters(currentSlideElement);
                    break;
                case 14: // Environmental Impact slide with counters
                    this.animateEnvironmentalCounters(currentSlideElement);
                    break;
                default:
                    // Re-trigger standard animations
                    this.replayStandardAnimations(currentSlideElement);
                    break;
            }
            
            // Trigger image animations
            this.animateImages(currentSlideElement);
            
        }, 200);
    }

    resetAnimations(slideElement) {
        const animatedElements = slideElement.querySelectorAll('[class*="animation"], .gallery-image, .tech-hero, .materials-hero, .benefits-hero, .challenges-hero, .conclusions-hero');
        animatedElements.forEach(el => {
            el.style.animation = 'none';
            el.offsetHeight; // Force reflow
            el.style.animation = null;
        });
    }

    animateImages(slideElement) {
        const images = slideElement.querySelectorAll('.gallery-image, .tech-hero, .materials-hero, .benefits-hero, .challenges-hero, .conclusions-hero, .hero-image');
        
        images.forEach((img, index) => {
            img.style.opacity = '0';
            img.style.transform = 'scale(0.8) translateY(20px)';
            
            setTimeout(() => {
                img.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
                img.style.opacity = '1';
                img.style.transform = 'scale(1) translateY(0)';
            }, 300 + (index * 150));
        });
    }

    replayStandardAnimations(slideElement) {
        const animatedElements = slideElement.querySelectorAll('.crisis-card, .tech-item, .stat-card, .process-step, .material-item, .story-card, .benefit-card, .challenge-item, .solution-item, .economic-card, .future-item, .timeline-item, .env-card, .conclusion-card');
        
        animatedElements.forEach((el, index) => {
            el.style.animation = 'none';
            el.offsetHeight; // Force reflow
            
            setTimeout(() => {
                el.style.animation = null;
            }, index * 100);
        });
    }

    animateCounters(slideElement) {
        const statCards = slideElement.querySelectorAll('.stat-card');
        
        statCards.forEach((card, index) => {
            const numberElement = card.querySelector('.stat-number');
            const targetValue = parseFloat(numberElement.getAttribute('data-target'));
            
            setTimeout(() => {
                this.animateNumber(numberElement, 0, targetValue, 2500, (value) => {
                    if (targetValue >= 1000) {
                        return '$' + value.toFixed(1) + 'B';
                    } else if (targetValue > 100) {
                        return '$' + value.toFixed(1) + 'M';
                    } else {
                        return value.toFixed(1) + '%';
                    }
                });
            }, index * 400);
        });
    }

    animateEconomicCounters(slideElement) {
        const economicCards = slideElement.querySelectorAll('.economic-card');
        
        economicCards.forEach((card, index) => {
            const numberElement = card.querySelector('.economic-number');
            const text = numberElement.textContent;
            
            setTimeout(() => {
                if (text.includes('%')) {
                    const target = parseInt(text);
                    this.animateNumber(numberElement, 0, target, 2000, (value) => Math.round(value) + '%');
                } else if (text.includes('$')) {
                    const target = parseInt(text.replace('$', '').replace('B', ''));
                    this.animateNumber(numberElement, 0, target, 2000, (value) => '$' + Math.round(value) + 'B');
                } else if (text.includes('-')) {
                    // Handle "2-3" case with typewriter effect
                    this.typewriterEffect(numberElement, '2-3', 500);
                } else {
                    const target = parseInt(text);
                    this.animateNumber(numberElement, 0, target, 2000, (value) => Math.round(value) + '%');
                }
            }, index * 250);
        });
    }

    animateEnvironmentalCounters(slideElement) {
        const envCards = slideElement.querySelectorAll('.env-card');
        
        envCards.forEach((card, index) => {
            const numberElement = card.querySelector('.env-number');
            const target = parseInt(numberElement.textContent);
            
            setTimeout(() => {
                this.animateNumber(numberElement, 0, target, 2200, (value) => Math.round(value) + '%');
            }, index * 300);
        });
    }

    animateNumber(element, start, end, duration, formatter) {
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Enhanced easing function for more dynamic animation
            const easeOutElastic = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress) * Math.sin((progress * 10 - 0.75) * (2 * Math.PI) / 3);
            const easeOutCubic = 1 - Math.pow(1 - progress, 3);
            
            // Use different easing for different ranges
            const easingProgress = end > 50 ? easeOutCubic : easeOutElastic;
            const currentValue = start + (end - start) * easingProgress;
            
            element.textContent = formatter ? formatter(currentValue) : Math.round(currentValue);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    typewriterEffect(element, text, duration) {
        element.textContent = '';
        let i = 0;
        const interval = duration / text.length;
        
        const type = () => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(type, interval);
            }
        };
        
        type();
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log('Error attempting to enable fullscreen:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }

    exitFullscreen() {
        if (document.fullscreenElement) {
            document.exitFullscreen();
        }
    }

    // Method to add visual feedback for interactions
    addButtonFeedback() {
        const buttons = document.querySelectorAll('.nav-btn');
        buttons.forEach(button => {
            button.addEventListener('mousedown', (e) => {
                e.stopPropagation();
                button.style.transform = 'translateY(-2px) scale(0.95)';
            });
            
            button.addEventListener('mouseup', (e) => {
                e.stopPropagation();
                button.style.transform = 'translateY(-2px) scale(1)';
            });
            
            button.addEventListener('mouseleave', () => {
                button.style.transform = '';
            });
        });
    }

    // Preload slides for smoother transitions
    preloadSlides() {
        this.slides.forEach(slide => {
            const images = slide.querySelectorAll('img');
            images.forEach(img => {
                if (!img.complete) {
                    const newImg = new Image();
                    newImg.src = img.src;
                }
            });
        });
    }

    // Add performance monitoring
    addPerformanceMonitoring() {
        let frameCount = 0;
        let lastTime = performance.now();
        
        const monitor = () => {
            frameCount++;
            const currentTime = performance.now();
            
            if (currentTime - lastTime >= 1000) {
                const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
                
                // Adjust quality based on performance
                if (fps < 30) {
                    document.body.classList.add('low-performance');
                } else {
                    document.body.classList.remove('low-performance');
                }
                
                frameCount = 0;
                lastTime = currentTime;
            }
            
            requestAnimationFrame(monitor);
        };
        
        requestAnimationFrame(monitor);
    }
}

// Enhanced Animation Effects
class AnimationEnhancer {
    static addParallaxEffect() {
        const shapes = document.querySelectorAll('.geometric-shape');
        let ticking = false;
        
        const updateParallax = (e) => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const x = e.clientX / window.innerWidth;
                    const y = e.clientY / window.innerHeight;
                    
                    shapes.forEach((shape, index) => {
                        const speed = (index + 1) * 0.3;
                        const xMovement = (x - 0.5) * speed * 15;
                        const yMovement = (y - 0.5) * speed * 15;
                        
                        shape.style.transform = `translate(${xMovement}px, ${yMovement}px)`;
                    });
                    
                    ticking = false;
                });
                ticking = true;
            }
        };
        
        document.addEventListener('mousemove', updateParallax);
        
        // Mobile tilt effect
        if (window.DeviceMotionEvent) {
            window.addEventListener('devicemotion', (e) => {
                const tiltX = e.accelerationIncludingGravity.x * 0.1;
                const tiltY = e.accelerationIncludingGravity.y * 0.1;
                
                shapes.forEach((shape, index) => {
                    const speed = (index + 1) * 0.5;
                    shape.style.transform = `translate(${tiltX * speed}px, ${tiltY * speed}px)`;
                });
            });
        }
    }

    static addHoverEffects() {
        const cards = document.querySelectorAll('.crisis-card, .tech-item, .stat-card, .story-card, .benefit-card, .conclusion-card');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.filter = 'brightness(1.1)';
                card.style.transform = card.style.transform + ' scale(1.02)';
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.filter = '';
                card.style.transform = card.style.transform.replace(' scale(1.02)', '');
            });
        });
    }

    static addPulseEffects() {
        const icons = document.querySelectorAll('.crisis-icon, .tech-icon, .benefit-icon, .conclusion-icon');
        
        icons.forEach(icon => {
            const pulseInterval = 4000 + Math.random() * 3000;
            
            setInterval(() => {
                if (document.visibilityState === 'visible') {
                    icon.style.animation = 'pulse 0.8s ease-in-out';
                    setTimeout(() => {
                        icon.style.animation = '';
                    }, 800);
                }
            }, pulseInterval);
        });
    }

    static addScrollReveal() {
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('revealed');
                    }
                });
            }, { threshold: 0.1 });

            document.querySelectorAll('.card, .item, img').forEach(el => {
                observer.observe(el);
            });
        }
    }
}

// Accessibility Manager
class AccessibilityManager {
    static init() {
        this.addSkipLinks();
        this.enhanceKeyboardNavigation();
        this.addScreenReaderSupport();
        this.respectMotionPreferences();
        this.addFocusManagement();
    }

    static addSkipLinks() {
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.textContent = 'Skip to main content';
        skipLink.className = 'skip-link';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 6px;
            background: #ff7043;
            color: #fff;
            padding: 8px 16px;
            text-decoration: none;
            border-radius: 4px;
            z-index: 10000;
            font-weight: 600;
            transition: top 0.3s ease;
        `;
        
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '6px';
        });
        
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });
        
        document.body.insertBefore(skipLink, document.body.firstChild);
    }

    static enhanceKeyboardNavigation() {
        // Add visible focus indicators
        const style = document.createElement('style');
        style.textContent = `
            .focus-visible {
                outline: 3px solid #ff7043 !important;
                outline-offset: 2px !important;
            }
        `;
        document.head.appendChild(style);

        // Enhanced focus management for interactive elements
        const interactiveElements = document.querySelectorAll('button, a, [tabindex], img[onclick], .gallery-image');
        
        interactiveElements.forEach(el => {
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    if (el.tagName !== 'A') {
                        e.preventDefault();
                        e.stopPropagation();
                        el.click();
                    }
                }
            });

            el.addEventListener('focus', () => {
                el.classList.add('focus-visible');
            });

            el.addEventListener('blur', () => {
                el.classList.remove('focus-visible');
            });
        });
    }

    static addScreenReaderSupport() {
        // Add aria-labels and descriptions
        const slides = document.querySelectorAll('.slide');
        slides.forEach((slide, index) => {
            slide.setAttribute('aria-label', `Slide ${index + 1} of 16`);
            slide.setAttribute('role', 'region');
        });

        // Add live region for slide changes
        const liveRegion = document.createElement('div');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        liveRegion.id = 'slide-announcer';
        liveRegion.style.cssText = `
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border-width: 0;
        `;
        document.body.appendChild(liveRegion);

        // Add alt text for images if missing
        document.querySelectorAll('img').forEach(img => {
            if (!img.alt && img.src) {
                img.alt = 'Construction and 3D printing related image';
            }
        });
    }

    static addFocusManagement() {
        // Focus trap for modals
        document.addEventListener('keydown', (e) => {
            const modal = document.querySelector('.image-modal.active');
            if (modal && e.key === 'Tab') {
                const focusableElements = modal.querySelectorAll(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                );
                const firstFocusable = focusableElements[0];
                const lastFocusable = focusableElements[focusableElements.length - 1];

                if (e.shiftKey) {
                    if (document.activeElement === firstFocusable) {
                        lastFocusable.focus();
                        e.preventDefault();
                    }
                } else {
                    if (document.activeElement === lastFocusable) {
                        firstFocusable.focus();
                        e.preventDefault();
                    }
                }
            }
        });
    }

    static respectMotionPreferences() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.body.classList.add('reduce-motion');
            
            // Disable autoplay animations
            const style = document.createElement('style');
            style.textContent = `
                .reduce-motion *,
                .reduce-motion *::before,
                .reduce-motion *::after {
                    animation-duration: 0.01ms !important;
                    animation-iteration-count: 1 !important;
                    transition-duration: 0.01ms !important;
                    scroll-behavior: auto !important;
                }
            `;
            document.head.appendChild(style);
        }
    }
}

// Enhanced Image Modal Styles
const modalStyles = document.createElement('style');
modalStyles.textContent = `
    .image-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 10000;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
    }

    .image-modal.active {
        opacity: 1;
        visibility: visible;
    }

    .modal-backdrop {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.95);
        backdrop-filter: blur(10px);
    }

    .modal-content {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .modal-image-container {
        max-width: 85%;
        max-height: 85%;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .modal-image {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
        border-radius: 10px;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
        transition: opacity 0.3s ease;
    }

    .modal-close {
        position: absolute;
        top: 20px;
        right: 20px;
        background: rgba(255, 112, 67, 0.9);
        color: white;
        border: none;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        font-size: 24px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
        backdrop-filter: blur(10px);
        z-index: 10001;
    }

    .modal-close:hover {
        background: rgba(255, 112, 67, 1);
        transform: scale(1.1);
    }

    .modal-nav {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        background: rgba(255, 112, 67, 0.9);
        color: white;
        border: none;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        font-size: 20px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
        backdrop-filter: blur(10px);
        z-index: 10001;
    }

    .modal-nav:hover:not(:disabled) {
        background: rgba(255, 112, 67, 1);
        transform: translateY(-50%) scale(1.1);
    }

    .modal-nav:disabled {
        opacity: 0.3;
        cursor: not-allowed;
    }

    .modal-prev {
        left: 30px;
    }

    .modal-next {
        right: 30px;
    }

    .modal-indicators {
        position: absolute;
        bottom: 60px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        gap: 12px;
        z-index: 10001;
    }

    .indicator {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.5);
        background: transparent;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .indicator.active {
        background: #ff7043;
        border-color: #ff7043;
        box-shadow: 0 0 10px rgba(255, 112, 67, 0.5);
    }

    .indicator:hover {
        border-color: #ff7043;
        transform: scale(1.2);
    }

    .modal-counter {
        position: absolute;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.7);
        color: white;
        padding: 8px 16px;
        border-radius: 20px;
        font-size: 14px;
        font-weight: 600;
        backdrop-filter: blur(10px);
        z-index: 10001;
    }

    /* Performance optimizations */
    .low-performance * {
        animation: none !important;
        transition: none !important;
    }

    .low-performance .modal-backdrop {
        backdrop-filter: none;
    }

    /* Clickable image indicators */
    .gallery-image, .hero-image, .tech-hero, .materials-hero, .benefits-hero, .challenges-hero, .conclusions-hero {
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;
    }

    .gallery-image::after, .hero-image::after, .tech-hero::after, .materials-hero::after, .benefits-hero::after, .challenges-hero::after, .conclusions-hero::after {
        content: '🔍';
        position: absolute;
        top: 10px;
        right: 10px;
        background: rgba(255, 112, 67, 0.9);
        color: white;
        padding: 8px;
        border-radius: 50%;
        font-size: 14px;
        opacity: 0;
        transition: all 0.3s ease;
        pointer-events: none;
    }

    .gallery-image:hover::after, .hero-image:hover::after, .tech-hero:hover::after, .materials-hero:hover::after, .benefits-hero:hover::after, .challenges-hero:hover::after, .conclusions-hero:hover::after {
        opacity: 1;
    }

    @media (max-width: 768px) {
        .modal-nav {
            width: 50px;
            height: 50px;
            font-size: 16px;
        }
        
        .modal-close {
            width: 40px;
            height: 40px;
            font-size: 20px;
        }
        
        .modal-prev {
            left: 15px;
        }
        
        .modal-next {
            right: 15px;
        }

        .modal-indicators {
            bottom: 40px;
        }

        .modal-counter {
            bottom: 10px;
        }

        .modal-image-container {
            max-width: 95%;
            max-height: 85%;
        }
    }
`;
document.head.appendChild(modalStyles);

// Initialize the presentation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing Enhanced 3D Printing Presentation...');
    
    // Initialize main presentation controller
    const presentation = new PresentationController();
    
    // Add enhanced animations and effects
    AnimationEnhancer.addParallaxEffect();
    AnimationEnhancer.addHoverEffects();
    AnimationEnhancer.addPulseEffects();
    AnimationEnhancer.addScrollReveal();
    
    // Initialize accessibility features
    AccessibilityManager.init();
    
    // Add button feedback and performance monitoring
    presentation.addButtonFeedback();
    presentation.preloadSlides();
    presentation.addPerformanceMonitoring();
    
    // Add custom CSS for enhanced animations
    const enhancedStyles = document.createElement('style');
    enhancedStyles.textContent = `
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); opacity: 0.8; }
            100% { transform: scale(1); opacity: 1; }
        }
        
        .revealed {
            animation: slideInUp 0.6s ease both;
        }
        
        .focus-visible {
            outline: 3px solid #ff7043 !important;
            outline-offset: 2px !important;
        }
        
        img.loading {
            opacity: 0.5;
            filter: blur(5px);
        }
        
        img.loaded {
            opacity: 1;
            filter: none;
            transition: all 0.3s ease;
        }
        
        img.error {
            opacity: 0.3;
            filter: grayscale(100%);
        }
    `;
    document.head.appendChild(enhancedStyles);
    
    console.log('🎉 Enhanced 3D Printing Presentation loaded successfully!');
    console.log('🎮 Controls: Arrow keys, Space, F for fullscreen, ESC to exit');
    console.log('📱 Touch gestures and image galleries supported');
    console.log('🖼️ Click on images to view in full screen modal');
});

// Handle page visibility changes for performance
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        document.body.classList.add('paused');
    } else {
        document.body.classList.remove('paused');
    }
});

// Handle fullscreen changes
document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
        document.body.classList.add('fullscreen-mode');
    } else {
        document.body.classList.remove('fullscreen-mode');
    }
});