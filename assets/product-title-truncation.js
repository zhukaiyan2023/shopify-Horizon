import { Component } from '@theme/component';

/** @typedef {typeof globalThis} Window */

/**
 * A component that handles title truncation with expand/collapse functionality
 * Limits title to 2 lines with expand arrow for longer titles
 *
 * @typedef {Object} Refs
 * @property {HTMLElement} [text] - The text element to truncate (optional)
 *
 * @extends {Component<Refs>}
 */
class ProductTitle extends Component {
  constructor() {
    super();
    this.isExpanded = false;
    this.needsExpansion = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this.#initializeTruncation();
  }

  /**
   * Initialize the title truncation
   */
  #initializeTruncation() {
    if ('ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(() => {
        this.#calculateTruncation();
      });

      this.resizeObserver.observe(this);
      this.#calculateTruncation();
    } else {
      /** @type {Window} */
      (window).addEventListener('resize', this.#handleResize.bind(this));
      this.#calculateTruncation();
    }
  }

  /**
   * Calculate truncation for the title and add expand/collapse button if needed
   */
  #calculateTruncation() {
    /** @type {HTMLElement} */
    const textElement = this.refs.text || this.querySelector('.title-text') || this.querySelector('h1') || this.querySelector('p') || this;
    if (!textElement || !textElement.textContent) return;

    // Remove existing expand button if any
    const existingButton = this.querySelector('.product-title-expand-btn');
    if (existingButton) {
      existingButton.remove();
    }

    // Reset styles to measure
    textElement.style.display = '';
    textElement.style.webkitBoxOrient = '';
    textElement.style.overflow = '';
    textElement.style.textOverflow = '';
    textElement.style.webkitLineClamp = '';
    textElement.style.maxHeight = '';

    // Measure if text exceeds 2 lines
    const computedStyle = window.getComputedStyle(textElement);
    const lineHeight = parseFloat(computedStyle.lineHeight) || parseFloat(computedStyle.fontSize) * 1.5;
    const maxHeight = lineHeight * 2;
    const actualHeight = textElement.scrollHeight;

    this.needsExpansion = actualHeight > maxHeight;

    if (this.needsExpansion && !this.isExpanded) {
      // Apply 2-line clamp
      textElement.style.display = '-webkit-box';
      textElement.style.webkitBoxOrient = 'vertical';
      textElement.style.overflow = 'hidden';
      textElement.style.textOverflow = 'ellipsis';
      textElement.style.webkitLineClamp = '2';
      textElement.style.maxHeight = `${maxHeight}px`;

      // Add expand button
      this.#addExpandButton();
    } else if (this.isExpanded) {
      // Show full text
      textElement.style.display = '';
      textElement.style.webkitBoxOrient = '';
      textElement.style.overflow = '';
      textElement.style.textOverflow = '';
      textElement.style.webkitLineClamp = '';
      textElement.style.maxHeight = '';

      // Add collapse button
      this.#addCollapseButton();
    } else {
      // Text fits in 2 lines, no button needed
      textElement.style.display = '';
      textElement.style.webkitBoxOrient = '';
      textElement.style.overflow = '';
      textElement.style.textOverflow = '';
      textElement.style.webkitLineClamp = '';
      textElement.style.maxHeight = '';
    }
  }

  /**
   * Add expand button
   */
  #addExpandButton() {
    // Remove existing button if any
    const existingButton = this.querySelector('.product-title-expand-btn');
    if (existingButton) {
      existingButton.remove();
    }

    const button = document.createElement('button');
    button.className = 'product-title-expand-btn';
    button.setAttribute('aria-label', 'Expand title');
    button.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `;
    button.addEventListener('click', () => {
      this.isExpanded = true;
      this.#calculateTruncation();
    });
    this.appendChild(button);
  }

  /**
   * Add collapse button
   */
  #addCollapseButton() {
    // Remove existing button if any
    const existingButton = this.querySelector('.product-title-expand-btn');
    if (existingButton) {
      existingButton.remove();
    }

    const button = document.createElement('button');
    button.className = 'product-title-expand-btn';
    button.setAttribute('aria-label', 'Collapse title');
    button.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 10L8 6L12 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `;
    button.addEventListener('click', () => {
      this.isExpanded = false;
      this.#calculateTruncation();
    });
    this.appendChild(button);
  }

  /**
   * Handle window resize events
   */
  #handleResize() {
    this.#calculateTruncation();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    window.removeEventListener('resize', this.#handleResize);
  }
}

if (!customElements.get('product-title')) {
  customElements.define('product-title', ProductTitle);
}

// Auto-initialize product titles on product pages
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeProductTitles);
} else {
  initializeProductTitles();
}

/**
 * Initialize product titles on product pages
 * Wraps product title text blocks with product-title element
 */
function initializeProductTitles() {
  // Find product title text blocks in product information section
  const productInfoSection = document.querySelector('.product-information');
  if (!productInfoSection) return;

  // Find text blocks that contain h1 (product titles)
  const textBlocks = productInfoSection.querySelectorAll('.text-block:has(h1)');
  
  textBlocks.forEach((textBlock) => {
    // Skip if already wrapped
    if (textBlock.closest('product-title')) return;

    const h1 = textBlock.querySelector('h1');
    if (!h1) return;

    // Check if this is likely a product title (not just any h1)
    // We'll wrap it if it's in the product details area
    const productDetails = textBlock.closest('.product-details');
    if (!productDetails) return;

    // Create product-title wrapper
    const productTitle = document.createElement('product-title');
    
    // Move the text block into the wrapper
    textBlock.parentNode.insertBefore(productTitle, textBlock);
    productTitle.appendChild(textBlock);
  });
}

export default ProductTitle;
