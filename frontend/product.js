/**
 * CAIROO — Dedicated Product Details View Logic
 * Fetches single item from Backend REST API with local fallback
 */

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  const detailContainer = document.getElementById('detailContainer');
  const backToCatLink = document.getElementById('backToCatLink');
  const crumbGender = document.getElementById('crumbGender');
  const crumbCategory = document.getElementById('crumbCategory');
  const crumbProductName = document.getElementById('crumbProductName');

  async function renderProduct() {
    const product = await fetchSingleProduct(productId);

    if (!product) {
      if (detailContainer) {
        detailContainer.innerHTML = `
          <div style="grid-column: 1 / -1; padding: 40px 0;">
            <p class="eyebrow">PIECE NOT FOUND</p>
            <h2 style="font-family: var(--serif); font-size: 36px; margin: 10px 0 20px;">The requested accessory is not available.</h2>
            <a href="products.html" class="tab-btn active" style="display: inline-block;">Return to Collections</a>
          </div>
        `;
      }
      return;
    }

    document.title = `${product.name} — CAIROO`;

    if (backToCatLink) {
      backToCatLink.href = `products.html?gender=${encodeURIComponent(product.gender)}&category=${encodeURIComponent(product.category)}`;
      backToCatLink.innerHTML = `&larr; Back to ${escapeHTML(product.gender)} ${escapeHTML(product.category)}`;
    }

    if (crumbGender) {
      crumbGender.href = `products.html?gender=${encodeURIComponent(product.gender)}`;
      crumbGender.textContent = product.gender;
    }
    if (crumbCategory) {
      crumbCategory.href = `products.html?gender=${encodeURIComponent(product.gender)}&category=${encodeURIComponent(product.category)}`;
      crumbCategory.textContent = product.category;
    }
    if (crumbProductName) {
      crumbProductName.textContent = product.name;
    }


    const isAvailable = Number(product.stock) > 0;
    const stockDotClass = isAvailable
      ? 'stock-dot'
      : 'stock-dot out';
    const stockText = isAvailable ? 'SALE' : 'SOLD OUT';


    const waMessage = encodeURIComponent(
      `Hello CAIROO Concierge, I would like to enquire about the ${product.name} (${formatINR(product.price)}). Could you please confirm current availability and dispatch details?`
    );
    const waLink = `https://wa.me/919342006264?text=${waMessage}`;

    if (detailContainer) {
      detailContainer.innerHTML = `
        <div class="detail-gallery">
          <div class="detail-main-image">
            <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)} luxury fashion accessory" />
          </div>
        </div>

        <div class="detail-info">
          <span class="detail-meta-tag">
            ${escapeHTML(product.gender.toUpperCase())} / ${escapeHTML(product.category.toUpperCase())} &nbsp;&middot;&nbsp; SKU: ${escapeHTML(product.sku || 'CAIROO-SPEC')}
          </span>

          <h1 class="detail-title">${escapeHTML(product.name)}</h1>

          <div class="detail-price-box">
            <span class="detail-price">${formatINR(product.price)}</span>
            <span class="detail-tax-note">Inclusive of all duties &amp; taxes</span>
          </div>

          <div class="stock-indicator">
            <span class="${stockDotClass}"></span>
            <span>${stockText}</span>
          </div>

          <p class="detail-desc">
            ${escapeHTML(product.description || 'Precision crafted accessory engineered for timeless weight and presence.')}
          </p>

          <div class="specs-panel">
            <h4>PRODUCT SPECIFICATIONS</h4>
            <div class="specs-grid">
              <div class="spec-item">
                <span>Material</span>
                <strong>${escapeHTML(product.material || 'Surgical Grade 316L Stainless Steel')}</strong>
              </div>
              <div class="spec-item">
                <span>Finish</span>
                <strong>${escapeHTML(product.finish || 'PVD Satin Finish')}</strong>
              </div>
              <div class="spec-item">
                <span>Available Sizes</span>
                <strong>${escapeHTML(product.sizes || 'Standard Sizing')}</strong>
              </div>
              <div class="spec-item">
                <span>Water &amp; Sweat Resistance</span>
                <strong>Hypoallergenic &amp; Tarnish-Free</strong>
              </div>
            </div>
          </div>

          <a href="${waLink}" target="_blank" rel="noopener noreferrer" class="wa-btn">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.5 11.8a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.3-4.9A8.4 8.4 0 1 1 20.5 11.8Z"/>
              <path d="M8.5 7.7c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.2.2-.2.4 0 .6.4.7 1.1 1.4 1.9 1.8.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .5-.3 1.1-.7 1.4-.5.4-1.1.6-1.7.5-1-.2-2.2-.7-3.4-1.8-1.4-1.2-2.2-2.7-2.4-3.7-.2-.7 0-1.4.4-1.9Z"/>
            </svg>
            ENQUIRE ON WHATSAPP
          </a>
        </div>
      `;
    }
  }

  window.addEventListener('storage', renderProduct);

  await renderProduct();
});
