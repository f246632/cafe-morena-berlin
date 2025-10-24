/**
 * Café Morena - Main JavaScript
 * Performance-optimized vanilla JavaScript for interactive features
 * @author Claude
 * @version 1.0.0
 */

'use strict';

// ============================================================================
// CONFIGURATION & CONSTANTS
// ============================================================================

const CONFIG = {
  // Animation settings
  scrollOffset: 80, // Offset for smooth scroll (to account for fixed nav)
  scrollBehavior: 'smooth',
  animationDelay: 100, // Stagger delay for animations (ms)

  // Intersection Observer thresholds
  lazyLoadThreshold: 0.1,
  animationThreshold: 0.15,

  // API endpoints
  menuDataUrl: '/data/menu.json',
  reviewsDataUrl: '/data/reviews.json',

  // Google Maps
  mapConfig: {
    center: { lat: 52.5496, lng: 13.3605 }, // Wedding, Berlin coordinates
    zoom: 16,
    styles: [] // Can add custom map styling
  }
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Debounce function to limit function execution rate
 */
const debounce = (func, wait = 100) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Throttle function to limit function execution rate
 */
const throttle = (func, limit = 100) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

/**
 * Get element's offset from top of page
 */
const getOffset = (element) => {
  const rect = element.getBoundingClientRect();
  return rect.top + window.pageYOffset;
};

/**
 * Check if element is in viewport
 */
const isInViewport = (element, threshold = 0) => {
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= -threshold &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) + threshold &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
};

// ============================================================================
// 1. SMOOTH SCROLLING NAVIGATION
// ============================================================================

class SmoothScroller {
  constructor() {
    this.navLinks = document.querySelectorAll('a[href^="#"]');
    this.sections = document.querySelectorAll('section[id]');
    this.init();
  }

  init() {
    // Set up smooth scroll on anchor links
    this.navLinks.forEach(link => {
      link.addEventListener('click', (e) => this.handleSmoothScroll(e));
    });

    // Update active nav on scroll
    window.addEventListener('scroll', throttle(() => this.updateActiveNav(), 100));

    // Initial check
    this.updateActiveNav();
  }

  handleSmoothScroll(e) {
    const href = e.currentTarget.getAttribute('href');

    // Only handle internal anchors
    if (!href || !href.startsWith('#')) return;

    const targetId = href.substring(1);
    if (!targetId) {
      // Scroll to top
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: CONFIG.scrollBehavior
      });
      return;
    }

    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      e.preventDefault();
      const targetPosition = getOffset(targetElement) - CONFIG.scrollOffset;

      window.scrollTo({
        top: targetPosition,
        behavior: CONFIG.scrollBehavior
      });

      // Update URL without jumping
      history.pushState(null, null, href);

      // Close mobile menu if open
      if (window.mobileMenu) {
        window.mobileMenu.close();
      }
    }
  }

  updateActiveNav() {
    let currentSection = '';
    const scrollPosition = window.pageYOffset + CONFIG.scrollOffset + 100;

    // Find current section
    this.sections.forEach(section => {
      const sectionTop = getOffset(section);
      const sectionHeight = section.offsetHeight;

      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        currentSection = section.getAttribute('id');
      }
    });

    // Update nav links
    this.navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${currentSection}`) {
        link.classList.add('active');
      }
    });
  }
}

// ============================================================================
// 2. MOBILE MENU TOGGLE
// ============================================================================

class MobileMenu {
  constructor() {
    this.menuToggle = document.querySelector('.menu-toggle, .hamburger, [data-menu-toggle]');
    this.mobileNav = document.querySelector('.mobile-nav, nav, [data-mobile-menu]');
    this.body = document.body;
    this.isOpen = false;

    if (this.menuToggle && this.mobileNav) {
      this.init();
    }
  }

  init() {
    // Toggle button click
    this.menuToggle.addEventListener('click', () => this.toggle());

    // Close on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (this.isOpen &&
          !this.mobileNav.contains(e.target) &&
          !this.menuToggle.contains(e.target)) {
        this.close();
      }
    });

    // Close on nav link click
    const navLinks = this.mobileNav.querySelectorAll('a');
    navLinks.forEach(link => {
      link.addEventListener('click', () => this.close());
    });

    // Handle window resize
    window.addEventListener('resize', debounce(() => {
      if (window.innerWidth > 768 && this.isOpen) {
        this.close();
      }
    }, 250));
  }

  toggle() {
    this.isOpen ? this.close() : this.open();
  }

  open() {
    this.isOpen = true;
    this.mobileNav.classList.add('active', 'open');
    this.menuToggle.classList.add('active');
    this.body.classList.add('menu-open');
    this.menuToggle.setAttribute('aria-expanded', 'true');

    // Prevent body scroll on mobile
    this.body.style.overflow = 'hidden';
  }

  close() {
    this.isOpen = false;
    this.mobileNav.classList.remove('active', 'open');
    this.menuToggle.classList.remove('active');
    this.body.classList.remove('menu-open');
    this.menuToggle.setAttribute('aria-expanded', 'false');

    // Restore body scroll
    this.body.style.overflow = '';
  }
}

// ============================================================================
// 3. LAZY LOADING FOR IMAGES
// ============================================================================

class LazyLoader {
  constructor() {
    this.images = document.querySelectorAll('img[data-src], img[loading="lazy"]');
    this.observer = null;
    this.init();
  }

  init() {
    // Use Intersection Observer for modern browsers
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => this.handleIntersection(entries),
        {
          rootMargin: '50px 0px',
          threshold: CONFIG.lazyLoadThreshold
        }
      );

      this.images.forEach(img => this.observer.observe(img));
    } else {
      // Fallback for older browsers
      this.loadAllImages();
    }
  }

  handleIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        this.loadImage(entry.target);
        this.observer.unobserve(entry.target);
      }
    });
  }

  loadImage(img) {
    const src = img.getAttribute('data-src') || img.src;

    if (!src) return;

    // Create a new image to preload
    const tempImg = new Image();

    tempImg.onload = () => {
      img.src = src;
      img.classList.add('loaded');
      img.removeAttribute('data-src');

      // Fade in effect
      img.style.opacity = '0';
      setTimeout(() => {
        img.style.transition = 'opacity 0.3s ease-in';
        img.style.opacity = '1';
      }, 10);
    };

    tempImg.onerror = () => {
      console.warn(`Failed to load image: ${src}`);
      img.classList.add('error');
    };

    tempImg.src = src;
  }

  loadAllImages() {
    this.images.forEach(img => this.loadImage(img));
  }
}

// ============================================================================
// 4. SCROLL-TRIGGERED ANIMATIONS
// ============================================================================

class ScrollAnimations {
  constructor() {
    this.animatedElements = document.querySelectorAll(
      '[data-animate], .fade-in, .slide-in, .animate-on-scroll'
    );
    this.observer = null;
    this.init();
  }

  init() {
    // Add initial state
    this.animatedElements.forEach((el, index) => {
      el.style.opacity = '0';
      el.style.transform = this.getInitialTransform(el);
      el.dataset.animationDelay = index * CONFIG.animationDelay;
    });

    // Use Intersection Observer
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => this.handleIntersection(entries),
        {
          rootMargin: '0px',
          threshold: CONFIG.animationThreshold
        }
      );

      this.animatedElements.forEach(el => this.observer.observe(el));
    } else {
      // Fallback: show all elements
      this.animatedElements.forEach(el => this.animateElement(el));
    }
  }

  getInitialTransform(element) {
    const animationType = element.dataset.animate || element.className;

    if (animationType.includes('slide-in-left') || animationType.includes('left')) {
      return 'translateX(-50px)';
    } else if (animationType.includes('slide-in-right') || animationType.includes('right')) {
      return 'translateX(50px)';
    } else if (animationType.includes('slide-in-up') || animationType.includes('up')) {
      return 'translateY(50px)';
    } else if (animationType.includes('slide-in-down') || animationType.includes('down')) {
      return 'translateY(-50px)';
    }

    return 'translateY(30px)'; // Default
  }

  handleIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.animationDelay) || 0;
        setTimeout(() => {
          this.animateElement(entry.target);
        }, delay);
        this.observer.unobserve(entry.target);
      }
    });
  }

  animateElement(element) {
    element.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    element.style.opacity = '1';
    element.style.transform = 'translate(0, 0)';
    element.classList.add('animated');
  }
}

// ============================================================================
// 5. FORM VALIDATION
// ============================================================================

class FormValidator {
  constructor(formSelector = 'form[data-validate], .contact-form') {
    this.form = document.querySelector(formSelector);

    if (this.form) {
      this.init();
    }
  }

  init() {
    this.form.addEventListener('submit', (e) => this.handleSubmit(e));

    // Real-time validation on blur
    const inputs = this.form.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
      input.addEventListener('blur', () => this.validateField(input));
      input.addEventListener('input', () => this.clearError(input));
    });
  }

  handleSubmit(e) {
    e.preventDefault();

    // Clear previous errors
    this.clearAllErrors();

    // Validate all fields
    const isValid = this.validateForm();

    if (isValid) {
      this.submitForm();
    } else {
      // Focus first error field
      const firstError = this.form.querySelector('.error, .invalid');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstError.focus();
      }
    }
  }

  validateForm() {
    let isValid = true;
    const requiredFields = this.form.querySelectorAll('[required]');

    requiredFields.forEach(field => {
      if (!this.validateField(field)) {
        isValid = false;
      }
    });

    return isValid;
  }

  validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name || field.id || 'This field';
    let isValid = true;
    let errorMessage = '';

    // Required field check
    if (field.hasAttribute('required') && !value) {
      isValid = false;
      errorMessage = `${fieldName} is required`;
    }

    // Email validation
    else if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid email address';
      }
    }

    // Phone validation (optional)
    else if (field.type === 'tel' && value) {
      const phoneRegex = /^[\d\s\-\+\(\)]+$/;
      if (!phoneRegex.test(value) || value.length < 6) {
        isValid = false;
        errorMessage = 'Please enter a valid phone number';
      }
    }

    // Min length validation
    else if (field.minLength && value.length > 0 && value.length < field.minLength) {
      isValid = false;
      errorMessage = `${fieldName} must be at least ${field.minLength} characters`;
    }

    // Max length validation
    else if (field.maxLength && value.length > field.maxLength) {
      isValid = false;
      errorMessage = `${fieldName} must not exceed ${field.maxLength} characters`;
    }

    // Show error or success
    if (!isValid) {
      this.showError(field, errorMessage);
    } else {
      this.showSuccess(field);
    }

    return isValid;
  }

  showError(field, message) {
    field.classList.add('error', 'invalid');
    field.classList.remove('valid');

    // Remove existing error message
    this.removeErrorMessage(field);

    // Create error message element
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.color = '#d32f2f';
    errorDiv.style.fontSize = '0.875rem';
    errorDiv.style.marginTop = '0.25rem';

    // Insert after field
    field.parentNode.insertBefore(errorDiv, field.nextSibling);

    // Set aria-invalid
    field.setAttribute('aria-invalid', 'true');
  }

  showSuccess(field) {
    field.classList.remove('error', 'invalid');
    field.classList.add('valid');
    this.removeErrorMessage(field);
    field.removeAttribute('aria-invalid');
  }

  clearError(field) {
    if (field.classList.contains('error')) {
      field.classList.remove('error', 'invalid');
      this.removeErrorMessage(field);
    }
  }

  removeErrorMessage(field) {
    const errorMessage = field.parentNode.querySelector('.error-message');
    if (errorMessage) {
      errorMessage.remove();
    }
  }

  clearAllErrors() {
    const errorFields = this.form.querySelectorAll('.error, .invalid');
    errorFields.forEach(field => this.clearError(field));

    const errorMessages = this.form.querySelectorAll('.error-message');
    errorMessages.forEach(msg => msg.remove());
  }

  async submitForm() {
    const formData = new FormData(this.form);
    const data = Object.fromEntries(formData.entries());

    // Show loading state
    const submitButton = this.form.querySelector('[type="submit"]');
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';

    try {
      // Simulate API call (replace with actual endpoint)
      await this.sendFormData(data);

      // Show success message
      this.showSuccessMessage();
      this.form.reset();

    } catch (error) {
      console.error('Form submission error:', error);
      this.showErrorMessage('Sorry, there was an error sending your message. Please try again.');
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    }
  }

  async sendFormData(data) {
    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('Form submitted:', data);
        resolve();
      }, 1000);
    });

    // Real implementation:
    // const response = await fetch('/api/contact', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(data)
    // });
    // return response.json();
  }

  showSuccessMessage() {
    const message = document.createElement('div');
    message.className = 'form-success-message';
    message.textContent = 'Thank you! Your message has been sent successfully.';
    message.style.cssText = `
      padding: 1rem;
      margin: 1rem 0;
      background-color: #4caf50;
      color: white;
      border-radius: 4px;
      text-align: center;
    `;

    this.form.insertBefore(message, this.form.firstChild);

    setTimeout(() => {
      message.remove();
    }, 5000);
  }

  showErrorMessage(text) {
    const message = document.createElement('div');
    message.className = 'form-error-message';
    message.textContent = text;
    message.style.cssText = `
      padding: 1rem;
      margin: 1rem 0;
      background-color: #d32f2f;
      color: white;
      border-radius: 4px;
      text-align: center;
    `;

    this.form.insertBefore(message, this.form.firstChild);

    setTimeout(() => {
      message.remove();
    }, 5000);
  }
}

// ============================================================================
// 6. GALLERY LIGHTBOX
// ============================================================================

class GalleryLightbox {
  constructor(gallerySelector = '.gallery, [data-gallery]') {
    this.gallery = document.querySelector(gallerySelector);
    this.images = [];
    this.currentIndex = 0;
    this.lightbox = null;

    if (this.gallery) {
      this.init();
    }
  }

  init() {
    // Get all gallery images
    this.images = Array.from(this.gallery.querySelectorAll('img'));

    // Add click handlers
    this.images.forEach((img, index) => {
      img.style.cursor = 'pointer';
      img.addEventListener('click', () => this.open(index));
    });

    // Create lightbox structure
    this.createLightbox();

    // Keyboard navigation
    document.addEventListener('keydown', (e) => this.handleKeyboard(e));
  }

  createLightbox() {
    this.lightbox = document.createElement('div');
    this.lightbox.className = 'lightbox';
    this.lightbox.innerHTML = `
      <div class="lightbox-overlay"></div>
      <div class="lightbox-content">
        <button class="lightbox-close" aria-label="Close">&times;</button>
        <button class="lightbox-prev" aria-label="Previous">&lsaquo;</button>
        <button class="lightbox-next" aria-label="Next">&rsaquo;</button>
        <img class="lightbox-image" src="" alt="">
        <div class="lightbox-caption"></div>
        <div class="lightbox-counter"></div>
      </div>
    `;

    // Add styles
    this.addLightboxStyles();

    // Add to DOM
    document.body.appendChild(this.lightbox);

    // Event listeners
    this.lightbox.querySelector('.lightbox-close').addEventListener('click', () => this.close());
    this.lightbox.querySelector('.lightbox-prev').addEventListener('click', () => this.prev());
    this.lightbox.querySelector('.lightbox-next').addEventListener('click', () => this.next());
    this.lightbox.querySelector('.lightbox-overlay').addEventListener('click', () => this.close());

    // Prevent content click from closing
    this.lightbox.querySelector('.lightbox-content').addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }

  addLightboxStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .lightbox {
        display: none;
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 9999;
      }

      .lightbox.active {
        display: block;
      }

      .lightbox-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
      }

      .lightbox-content {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .lightbox-image {
        max-width: 90%;
        max-height: 90%;
        object-fit: contain;
        animation: lightboxZoom 0.3s ease-out;
      }

      @keyframes lightboxZoom {
        from {
          transform: scale(0.8);
          opacity: 0;
        }
        to {
          transform: scale(1);
          opacity: 1;
        }
      }

      .lightbox-close,
      .lightbox-prev,
      .lightbox-next {
        position: absolute;
        background: rgba(255, 255, 255, 0.1);
        border: none;
        color: white;
        font-size: 2rem;
        padding: 0.5rem 1rem;
        cursor: pointer;
        transition: background 0.3s;
        z-index: 10000;
      }

      .lightbox-close:hover,
      .lightbox-prev:hover,
      .lightbox-next:hover {
        background: rgba(255, 255, 255, 0.2);
      }

      .lightbox-close {
        top: 1rem;
        right: 1rem;
        font-size: 3rem;
        line-height: 1;
        padding: 0.25rem 0.75rem;
      }

      .lightbox-prev {
        left: 1rem;
        top: 50%;
        transform: translateY(-50%);
        font-size: 4rem;
        padding: 0.25rem 0.5rem;
        line-height: 1;
      }

      .lightbox-next {
        right: 1rem;
        top: 50%;
        transform: translateY(-50%);
        font-size: 4rem;
        padding: 0.25rem 0.5rem;
        line-height: 1;
      }

      .lightbox-caption {
        position: absolute;
        bottom: 4rem;
        left: 50%;
        transform: translateX(-50%);
        color: white;
        text-align: center;
        padding: 0.5rem 1rem;
        background: rgba(0, 0, 0, 0.5);
        border-radius: 4px;
        max-width: 80%;
      }

      .lightbox-counter {
        position: absolute;
        bottom: 1rem;
        left: 50%;
        transform: translateX(-50%);
        color: white;
        font-size: 0.875rem;
      }

      @media (max-width: 768px) {
        .lightbox-prev,
        .lightbox-next {
          font-size: 2rem;
          padding: 0.5rem;
        }

        .lightbox-image {
          max-width: 95%;
          max-height: 80%;
        }
      }
    `;
    document.head.appendChild(style);
  }

  open(index) {
    this.currentIndex = index;
    this.updateImage();
    this.lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  next() {
    this.currentIndex = (this.currentIndex + 1) % this.images.length;
    this.updateImage();
  }

  prev() {
    this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
    this.updateImage();
  }

  updateImage() {
    const img = this.images[this.currentIndex];
    const lightboxImg = this.lightbox.querySelector('.lightbox-image');
    const caption = this.lightbox.querySelector('.lightbox-caption');
    const counter = this.lightbox.querySelector('.lightbox-counter');

    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    caption.textContent = img.alt || '';
    counter.textContent = `${this.currentIndex + 1} / ${this.images.length}`;
  }

  handleKeyboard(e) {
    if (!this.lightbox.classList.contains('active')) return;

    switch(e.key) {
      case 'Escape':
        this.close();
        break;
      case 'ArrowLeft':
        this.prev();
        break;
      case 'ArrowRight':
        this.next();
        break;
    }
  }
}

// ============================================================================
// 7. DYNAMIC MENU RENDERING
// ============================================================================

class MenuRenderer {
  constructor(containerSelector = '#menu-container, [data-menu-container]') {
    this.container = document.querySelector(containerSelector);
    this.menuData = null;

    if (this.container) {
      this.init();
    }
  }

  async init() {
    try {
      await this.loadMenuData();
      this.render();
    } catch (error) {
      console.error('Failed to load menu:', error);
      this.showError();
    }
  }

  async loadMenuData() {
    const response = await fetch(CONFIG.menuDataUrl);
    if (!response.ok) throw new Error('Failed to fetch menu data');
    this.menuData = await response.json();
  }

  render() {
    if (!this.menuData) return;

    const html = `
      <div class="menu-header">
        <h2>${this.menuData.cafe_name} Menu</h2>
        <p class="menu-subtitle">Price Range: ${this.menuData.price_range}</p>
        <p class="menu-updated">Last Updated: ${new Date(this.menuData.last_updated).toLocaleDateString()}</p>
      </div>

      ${this.renderDietaryInfo()}

      <div class="menu-sections">
        ${this.menuData.menu_sections.map(section => this.renderSection(section)).join('')}
      </div>
    `;

    this.container.innerHTML = html;

    // Add animation classes
    setTimeout(() => {
      const items = this.container.querySelectorAll('.menu-item');
      items.forEach((item, index) => {
        setTimeout(() => {
          item.classList.add('visible');
        }, index * 50);
      });
    }, 100);
  }

  renderSection(section) {
    return `
      <div class="menu-section" data-animate="fade-in">
        <h3 class="section-title">${section.section}</h3>
        <p class="section-description">${section.description}</p>
        <div class="menu-items">
          ${section.items.map(item => this.renderItem(item)).join('')}
        </div>
      </div>
    `;
  }

  renderItem(item) {
    const popularBadge = item.popular ? '<span class="badge popular">Popular</span>' : '';
    const dietaryBadges = this.renderDietaryBadges(item.dietary || []);

    return `
      <div class="menu-item">
        <div class="item-header">
          <h4 class="item-name">${item.name}</h4>
          <span class="item-price">${item.price}</span>
        </div>
        <p class="item-description">${item.description}</p>
        <div class="item-badges">
          ${popularBadge}
          ${dietaryBadges}
        </div>
      </div>
    `;
  }

  renderDietaryBadges(dietary) {
    const badgeMap = {
      'vegetarian': '🌱 Vegetarian',
      'vegetarian-option': '🌱 Vegetarian Option',
      'vegan': '🌿 Vegan',
      'vegan-option': '🌿 Vegan Option',
      'gluten-free': '🌾 Gluten-Free',
      'gluten-free-option': '🌾 GF Option'
    };

    return dietary
      .map(diet => `<span class="badge dietary ${diet}">${badgeMap[diet] || diet}</span>`)
      .join('');
  }

  renderDietaryInfo() {
    if (!this.menuData.dietary_info) return '';

    return `
      <div class="dietary-info">
        <h4>Dietary Information</h4>
        <ul>
          ${Object.entries(this.menuData.dietary_info)
            .map(([key, value]) => `<li><strong>${this.formatKey(key)}:</strong> ${value}</li>`)
            .join('')}
        </ul>
      </div>
    `;
  }

  formatKey(key) {
    return key
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  showError() {
    this.container.innerHTML = `
      <div class="menu-error">
        <p>Sorry, we couldn't load the menu at this time. Please try again later.</p>
      </div>
    `;
  }
}

// ============================================================================
// 8. DYNAMIC REVIEWS RENDERING
// ============================================================================

class ReviewsRenderer {
  constructor(containerSelector = '#reviews-container, [data-reviews-container]') {
    this.container = document.querySelector(containerSelector);
    this.reviewsData = null;

    if (this.container) {
      this.init();
    }
  }

  async init() {
    try {
      await this.loadReviewsData();
      this.render();
    } catch (error) {
      console.error('Failed to load reviews:', error);
      this.showError();
    }
  }

  async loadReviewsData() {
    const response = await fetch(CONFIG.reviewsDataUrl);
    if (!response.ok) throw new Error('Failed to fetch reviews data');
    this.reviewsData = await response.json();
  }

  render() {
    if (!this.reviewsData) return;

    const html = `
      <div class="reviews-header">
        <h2>Customer Reviews</h2>
        ${this.renderOverallRatings()}
      </div>

      <div class="reviews-list">
        ${this.reviewsData.reviews.map(review => this.renderReview(review)).join('')}
      </div>

      ${this.renderHighlights()}
    `;

    this.container.innerHTML = html;
  }

  renderOverallRatings() {
    const { google_rating, tripadvisor_rating, restaurant_guru_rating, total_reviews } = this.reviewsData;

    return `
      <div class="overall-ratings">
        <div class="rating-item">
          <strong>Google</strong>
          <div class="rating-display">
            ${this.renderStars(parseFloat(google_rating))}
            <span class="rating-text">${google_rating}</span>
          </div>
          <span class="review-count">${total_reviews} reviews</span>
        </div>

        <div class="rating-item">
          <strong>TripAdvisor</strong>
          <div class="rating-display">
            ${this.renderStars(parseFloat(tripadvisor_rating))}
            <span class="rating-text">${tripadvisor_rating}</span>
          </div>
          <span class="review-count">${this.reviewsData.tripadvisor_reviews} reviews</span>
        </div>

        <div class="rating-item">
          <strong>Restaurant Guru</strong>
          <div class="rating-display">
            ${this.renderStars(parseFloat(restaurant_guru_rating))}
            <span class="rating-text">${restaurant_guru_rating}</span>
          </div>
        </div>
      </div>
    `;
  }

  renderReview(review) {
    const verifiedBadge = review.verified ? '<span class="verified-badge">✓ Verified</span>' : '';

    return `
      <div class="review-card" data-animate="fade-in">
        <div class="review-header">
          <div class="review-author">
            <strong>${review.author}</strong>
            <span class="review-platform">${review.platform}</span>
          </div>
          <div class="review-rating">
            ${this.renderStars(review.rating)}
          </div>
        </div>
        <p class="review-text">${review.text}</p>
        <div class="review-footer">
          <span class="review-date">${review.date}</span>
          ${verifiedBadge}
        </div>
      </div>
    `;
  }

  renderStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    let stars = '';

    // Full stars
    for (let i = 0; i < fullStars; i++) {
      stars += '<span class="star full">★</span>';
    }

    // Half star
    if (hasHalfStar) {
      stars += '<span class="star half">★</span>';
    }

    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
      stars += '<span class="star empty">☆</span>';
    }

    return `<div class="stars">${stars}</div>`;
  }

  renderHighlights() {
    if (!this.reviewsData.highlights) return '';

    return `
      <div class="review-highlights">
        <h3>What Customers Love</h3>
        <ul>
          ${this.reviewsData.highlights.map(highlight => `<li>${highlight}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  showError() {
    this.container.innerHTML = `
      <div class="reviews-error">
        <p>Sorry, we couldn't load reviews at this time. Please try again later.</p>
      </div>
    `;
  }
}

// ============================================================================
// 9. GOOGLE MAPS INTEGRATION
// ============================================================================

class GoogleMapsHandler {
  constructor(mapSelector = '#map, [data-map]') {
    this.mapElement = document.querySelector(mapSelector);
    this.map = null;
    this.marker = null;

    if (this.mapElement) {
      this.init();
    }
  }

  init() {
    // Check if Google Maps API is loaded
    if (typeof google !== 'undefined' && google.maps) {
      this.initMap();
    } else {
      // Wait for API to load
      window.initGoogleMap = () => this.initMap();

      // Show placeholder
      this.showPlaceholder();
    }
  }

  initMap() {
    try {
      // Create map
      this.map = new google.maps.Map(this.mapElement, {
        center: CONFIG.mapConfig.center,
        zoom: CONFIG.mapConfig.zoom,
        styles: CONFIG.mapConfig.styles,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true
      });

      // Add marker
      this.marker = new google.maps.Marker({
        position: CONFIG.mapConfig.center,
        map: this.map,
        title: 'Café Morena',
        animation: google.maps.Animation.DROP
      });

      // Add info window
      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="padding: 10px;">
            <h3 style="margin: 0 0 8px 0;">Café Morena</h3>
            <p style="margin: 0; color: #666;">
              Traditional café in Wedding, Berlin<br>
              Click for directions
            </p>
          </div>
        `
      });

      // Show info window on marker click
      this.marker.addListener('click', () => {
        infoWindow.open(this.map, this.marker);
      });

      // Open Google Maps directions on info window click
      google.maps.event.addListener(infoWindow, 'domready', () => {
        const infoContent = document.querySelector('.gm-style-iw');
        if (infoContent) {
          infoContent.style.cursor = 'pointer';
          infoContent.addEventListener('click', () => {
            const { lat, lng } = CONFIG.mapConfig.center;
            window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
          });
        }
      });

    } catch (error) {
      console.error('Error initializing Google Maps:', error);
      this.showError();
    }
  }

  showPlaceholder() {
    this.mapElement.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; background: #f0f0f0;">
        <p>Loading map...</p>
      </div>
    `;
  }

  showError() {
    this.mapElement.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; background: #f9f9f9; padding: 20px; text-align: center;">
        <div>
          <p>Unable to load map.</p>
          <a href="https://www.google.com/maps/search/Café+Morena+Wedding+Berlin" target="_blank" style="color: #d35400;">
            View on Google Maps →
          </a>
        </div>
      </div>
    `;
  }
}

// ============================================================================
// 10. INITIALIZATION & APP CONTROLLER
// ============================================================================

class CafeMorenaApp {
  constructor() {
    this.components = {};
    this.init();
  }

  init() {
    // Wait for DOM to be fully loaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.initializeComponents());
    } else {
      this.initializeComponents();
    }
  }

  initializeComponents() {
    console.log('🎉 Initializing Café Morena website...');

    // Initialize all components
    try {
      this.components.smoothScroller = new SmoothScroller();
      this.components.mobileMenu = new MobileMenu();
      this.components.lazyLoader = new LazyLoader();
      this.components.scrollAnimations = new ScrollAnimations();
      this.components.formValidator = new FormValidator();
      this.components.galleryLightbox = new GalleryLightbox();
      this.components.menuRenderer = new MenuRenderer();
      this.components.reviewsRenderer = new ReviewsRenderer();
      this.components.googleMaps = new GoogleMapsHandler();

      // Make mobile menu globally accessible
      window.mobileMenu = this.components.mobileMenu;

      console.log('✅ All components initialized successfully');

      // Add loaded class to body
      document.body.classList.add('app-loaded');

    } catch (error) {
      console.error('❌ Error initializing components:', error);
    }
  }

  // Public API for manual component refresh
  refresh(componentName) {
    if (this.components[componentName]) {
      this.components[componentName].init();
    }
  }
}

// ============================================================================
// START APPLICATION
// ============================================================================

// Initialize the app
const app = new CafeMorenaApp();

// Export for global access (optional)
window.CafeMorenaApp = app;

// Service Worker registration (optional - for PWA functionality)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Uncomment to register service worker
    // navigator.serviceWorker.register('/sw.js')
    //   .then(reg => console.log('Service Worker registered'))
    //   .catch(err => console.log('Service Worker registration failed'));
  });
}

console.log('☕ Café Morena - Website Loaded Successfully');
