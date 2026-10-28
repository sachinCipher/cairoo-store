/**
 * CAIROO — Category Listing & Filtering Engine
 * Integrates with Backend REST API & Local Fallback
 */

document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  let activeGender = urlParams.get('gender') || 'Boys';
  let activeCategory = urlParams.get('category') || 'All';

  if (activeGender.toLowerCase() === 'girls') {
    activeGender = 'Girls';
  } else {
    activeGender = 'Boys';
  }

  const catalogueTitle = document.getElementById('catalogueTitle');
  const catalogueEyebrow = document.getElementById('catalogueEyebrow');
  const catalogueCount = document.getElementById('catalogueCount');
  const categoryTabs = document.getElementById('categoryTabs');
  const productGrid = document.getElementById('productGrid');
  const breadcrumbGender = document.getElementById('breadcrumbGender');
  const breadcrumbCategory = document.getElementById('breadcrumbCategory');

  const navBoys = document.getElementById('navBoys');
  const navGirls = document.getElementById('navGirls');
  if (navBoys && navGirls) {
    if (activeGender === 'Boys') {
      navBoys.classList.add('active');
    } else {
      navGirls.classList.add('active');
    }
  }

  function renderCategoryTabs() {
    if (!categoryTabs) return;

    const availableCategories = CAIROO_CATEGORIES[activeGender] || [];
    
    let html = `
      <button class="tab-btn ${activeCategory === 'All' ? 'active' : ''}" data-cat="All">
        All ${activeGender}
      </button>
    `;

    availableCategories.forEach(cat => {
      const isSelected = activeCategory.toLowerCase() === cat.id.toLowerCase();
      html += `
        <button class="tab-btn ${isSelected ? 'active' : ''}" data-cat="${escapeHTML(cat.id)}">
          ${escapeHTML(cat.name)}
        </button>
      `;
    });

    categoryTabs.innerHTML = html;

    categoryTabs.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-cat');
        activeCategory = cat;
        
        const newUrl = new URL(window.location);
        newUrl.searchParams.set('gender', activeGender);
        if (cat === 'All') {
          newUrl.searchParams.delete('category');
        } else {
          newUrl.searchParams.set('category', cat);
        }
        window.history.pushState({}, '', newUrl);

        renderProducts();
      });
    });
  }

  async function renderProducts() {
    // Fetch products from backend API (with fallback)
    const products = await fetchProductsFromAPI({
      gender: activeGender,
      category: activeCategory
    });

    // Secondary client filter to guarantee zero cross-contamination
    const filtered = products.filter(p => {
      if (p.active === 0 || p.active === false || p.active === 'false') return false;
      if (p.gender.toLowerCase() !== activeGender.toLowerCase()) return false;
      if (activeCategory !== 'All' && p.category.toLowerCase() !== activeCategory.toLowerCase()) {
        return false;
      }
      return true;
    });

    if (breadcrumbGender) {
      breadcrumbGender.textContent = activeGender;
      breadcrumbGender.href = `products.html?gender=${activeGender}`;
    }
    if (breadcrumbCategory) {
      breadcrumbCategory.textContent = activeCategory === 'All' ? 'All Pieces' : activeCategory;
    }

    if (catalogueEyebrow) {
      catalogueEyebrow.textContent = `FOR ${activeGender.toUpperCase()}`;
    }
    if (catalogueTitle) {
      catalogueTitle.textContent = activeCategory === 'All' 
        ? `${activeGender} Collection` 
        : `${activeCategory}`;
    }
    if (catalogueCount) {
      catalogueCount.textContent = `${filtered.length} AVAILABLE ${filtered.length === 1 ? 'PIECE' : 'PIECES'}`;
    }

    categoryTabs.querySelectorAll('.tab-btn').forEach(btn => {
      const cat = btn.getAttribute('data-cat');
      btn.classList.toggle('active', (cat === activeCategory) || (cat === 'All' && activeCategory === 'All'));
    });

    if (!productGrid) return;

    if (filtered.length === 0) {
      productGrid.innerHTML = `
        <div class="empty-state">
          <p>No accessories currently available in this category.</p>
        </div>
      `;
      return;
    }

    productGrid.innerHTML = filtered.map(p => {
      const stockBadge = p.stock > 0
          ? `<span class="stock-tag sale">SALE</span>`
          : `<span class="stock-tag sold-out">SOLD OUT</span>`;

      return `
        <article class="product-card">
          <a class="product-card-photo" href="product.html?id=${encodeURIComponent(p.id)}">
            <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)} accessory" loading="lazy">
            ${stockBadge}
          </a>
          <div class="product-card-body">
            <span class="product-card-category">${escapeHTML(p.gender)} / ${escapeHTML(p.category)}</span>
            <h3 class="product-card-title">${escapeHTML(p.name)}</h3>
            <div class="product-card-price">${formatINR(p.price)}</div>
            <a class="product-card-action" href="product.html?id=${encodeURIComponent(p.id)}">
              View Details &rarr;
            </a>
          </div>
        </article>
      `;
    }).join('');
  }

  window.addEventListener('popstate', () => {
    const params = new URLSearchParams(window.location.search);
    activeGender = params.get('gender') || 'Boys';
    activeCategory = params.get('category') || 'All';
    renderCategoryTabs();
    renderProducts();
  });

  window.addEventListener('storage', () => {
    renderProducts();
  });

  renderCategoryTabs();
  renderProducts();
});
