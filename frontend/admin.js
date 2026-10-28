/**
 * CAIROO — Admin Management Controller
 * Fully integrated with Node.js & SQLite REST API
 */

const TOKEN_KEY = 'CAIROO_admin_token';

// Category Schema
const CATEGORIES = {
  Boys: [
    { id: 'Chains', name: 'Chains' },
    { id: 'Rings', name: 'Rings' },
    { id: 'Bracelets', name: 'Bracelets' },
    { id: 'Studs', name: 'Studs' }
  ],
  Girls: [
    { id: 'Chains', name: 'Chains' }
  ]
};

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const loginSection = document.getElementById('loginSection');
  const dashboardSection = document.getElementById('dashboardSection');
  const loginForm = document.getElementById('loginForm');
  const adminUsername = document.getElementById('adminUsername');
  const adminPassword = document.getElementById('adminPassword');
  const loginError = document.getElementById('loginError');
  const loginSubmitBtn = document.getElementById('loginSubmitBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const authActions = document.getElementById('authActions');
  const adminUsernameBadge = document.getElementById('adminUsernameBadge');

  const statTotalProducts = document.getElementById('statTotalProducts');
  const statTotalUnits = document.getElementById('statTotalUnits');
  const statLowStock = document.getElementById('statLowStock');
  const statCategories = document.getElementById('statCategories');

  const productForm = document.getElementById('productForm');
  const formHeading = document.getElementById('formHeading');
  const editProductId = document.getElementById('editProductId');
  const prodName = document.getElementById('prodName');
  const prodSku = document.getElementById('prodSku');
  const prodGender = document.getElementById('prodGender');
  const prodCategory = document.getElementById('prodCategory');
  const prodPrice = document.getElementById('prodPrice');
  const prodStock = document.getElementById('prodStock');
  const prodImage = document.getElementById('prodImage');
  const prodImagePreset = document.getElementById('prodImagePreset');
  const prodFileInput = document.getElementById('prodFileInput');
  const uploadTriggerBtn = document.getElementById('uploadTriggerBtn');
  const uploadStatus = document.getElementById('uploadStatus');
  const prodMaterial = document.getElementById('prodMaterial');
  const prodFinish = document.getElementById('prodFinish');
  const prodSizes = document.getElementById('prodSizes');
  const prodDescription = document.getElementById('prodDescription');
  const prodActive = document.getElementById('prodActive');
  const saveBtn = document.getElementById('saveBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  const formFeedback = document.getElementById('formFeedback');
  const filterInput = document.getElementById('filterInput');
  const inventoryTableBody = document.getElementById('inventoryTableBody');
  const scrollToFormBtn = document.getElementById('scrollToFormBtn');
  const formCard = document.getElementById('formCard');

  // Change Password Modal Elements
  const changePassModal = document.getElementById('changePassModal');
  const openChangePassBtn = document.getElementById('openChangePassBtn');
  const closePassModalBtn = document.getElementById('closePassModalBtn');
  const changePasswordForm = document.getElementById('changePasswordForm');
  const currentPassword = document.getElementById('currentPassword');
  const newPassword = document.getElementById('newPassword');
  const changePassFeedback = document.getElementById('changePassFeedback');

  let currentProducts = [];

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function setToken(token) {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  function formatINR(value) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(Number(value) || 0);
  }

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[c]));
  }

  // --- Session Validation ---
  async function verifySession() {
    const token = getToken();
    if (!token) {
      showLogin();
      return;
    }

    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        showDashboard(data.admin.username);
        loadDashboardData();
      } else {
        setToken(null);
        showLogin();
      }
    } catch (err) {
      console.warn('Backend connection error:', err);
      showLogin('Cannot connect to backend server. Make sure the Node server is running.');
    }
  }

  function showLogin(msg = '') {
    loginSection.style.display = 'block';
    dashboardSection.style.display = 'none';
    authActions.style.display = 'none';
    if (msg) loginError.textContent = msg;
  }

  function showDashboard(username) {
    loginSection.style.display = 'none';
    dashboardSection.style.display = 'block';
    authActions.style.display = 'flex';
    adminUsernameBadge.textContent = `Admin: ${username}`;
  }

  // --- Sign In Handler ---
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      loginError.textContent = '';
      loginSubmitBtn.disabled = true;
      loginSubmitBtn.textContent = 'AUTHENTICATING...';

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: adminUsername.value.trim(),
            password: adminPassword.value
          })
        });

        const data = await res.json();
        if (res.ok && data.success) {
          setToken(data.token);
          loginForm.reset();
          showDashboard(data.admin.username);
          loadDashboardData();
        } else {
          loginError.textContent = data.error || 'Authentication failed.';
        }
      } catch (err) {
        loginError.textContent = 'Server connection error. Ensure backend is running.';
      } finally {
        loginSubmitBtn.disabled = false;
        loginSubmitBtn.textContent = 'SIGN IN TO DASHBOARD →';
      }
    });
  }

  // --- Log Out Handler ---
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      const token = getToken();
      if (token) {
        try {
          await fetch('/api/auth/logout', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
          });
        } catch {}
      }
      setToken(null);
      showLogin();
    });
  }

  // --- Change Password Handlers ---
  if (openChangePassBtn) {
    openChangePassBtn.addEventListener('click', () => {
      changePasswordForm.reset();
      changePassFeedback.textContent = '';
      changePassModal.classList.add('show');
    });
  }

  if (closePassModalBtn) {
    closePassModalBtn.addEventListener('click', () => {
      changePassModal.classList.remove('show');
    });
  }

  if (changePasswordForm) {
    changePasswordForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      changePassFeedback.textContent = 'Updating...';
      changePassFeedback.style.color = 'var(--gold-accent)';

      const token = getToken();
      try {
        const res = await fetch('/api/auth/change-password', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            currentPassword: currentPassword.value,
            newPassword: newPassword.value
          })
        });

        const data = await res.json();
        if (res.ok && data.success) {
          changePassFeedback.textContent = '✓ Password changed successfully.';
          setTimeout(() => {
            changePassModal.classList.remove('show');
          }, 1500);
        } else {
          changePassFeedback.textContent = data.error || 'Password update failed.';
          changePassFeedback.style.color = '#ef4444';
        }
      } catch (err) {
        changePassFeedback.textContent = 'Error connecting to server.';
        changePassFeedback.style.color = '#ef4444';
      }
    });
  }

  // --- Category Options Sync ---
  function updateCategoryOptions() {
    const selectedGender = prodGender.value;
    const cats = CATEGORIES[selectedGender] || [];
    prodCategory.innerHTML = cats.map(c => `
      <option value="${c.id}">${c.name}</option>
    `).join('');
  }

  if (prodGender) {
    prodGender.addEventListener('change', updateCategoryOptions);
  }

  if (prodImagePreset) {
    prodImagePreset.addEventListener('change', () => {
      if (prodImagePreset.value) {
        prodImage.value = prodImagePreset.value;
      }
    });
  }

  // --- Image File Upload ---
  if (uploadTriggerBtn && prodFileInput) {
    uploadTriggerBtn.addEventListener('click', () => {
      prodFileInput.click();
    });

    prodFileInput.addEventListener('change', async () => {
      const file = prodFileInput.files[0];
      if (!file) return;

      uploadStatus.textContent = `Uploading ${file.name}...`;
      const formData = new FormData();
      formData.append('image', file);

      const token = getToken();
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: formData
        });

        const data = await res.json();
        if (res.ok && data.success) {
          prodImage.value = data.filePath;
          uploadStatus.textContent = `✓ Uploaded: ${data.filePath}`;
        } else {
          uploadStatus.textContent = data.error || 'Upload failed.';
          uploadStatus.style.color = '#ef4444';
        }
      } catch (err) {
        uploadStatus.textContent = 'Upload network error.';
        uploadStatus.style.color = '#ef4444';
      }
    });
  }

  // --- Load Metrics & Product Data ---
  async function loadDashboardData() {
    const token = getToken();
    try {
      // 1. Fetch live metrics
      const metricsRes = await fetch('/api/admin/metrics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (metricsRes.ok) {
        const m = await metricsRes.json();
        statTotalProducts.textContent = m.totalProducts;
        statTotalUnits.textContent = m.totalUnits;
        statLowStock.textContent = m.lowStockCount;
        statCategories.textContent = m.activeCategories;
      }

      // 2. Fetch full inventory
      const prodRes = await fetch('/api/products?all=true', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (prodRes.ok) {
        currentProducts = await prodRes.json();
        renderTable();
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    }
  }

  function renderTable() {
    const filterTerm = (filterInput.value || '').toLowerCase().trim();

    const filtered = currentProducts.filter(p => {
      if (!filterTerm) return true;
      const haystack = `${p.name} ${p.sku} ${p.gender} ${p.category}`.toLowerCase();
      return haystack.includes(filterTerm);
    });

    if (filtered.length === 0) {
      inventoryTableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 30px; color: var(--text-muted);">
            No matching products found in database.
          </td>
        </tr>
      `;
      return;
    }

    inventoryTableBody.innerHTML = filtered.map(p => {
      const isLow = Number(p.stock) <= 5;
      const stockDisplay = isLow
        ? `<strong style="color: #fbbf24;">${p.stock} (Low)</strong>`
        : `<span>${p.stock}</span>`;

      const statusBadge = (p.active === 1 || p.active === true)
        ? `<span class="badge-pill active">Visible</span>`
        : `<span class="badge-pill hidden-badge">Hidden</span>`;

      return `
        <tr>
          <td style="width: 60px;">
            <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" style="width: 44px; height: 50px; object-fit: cover; border-radius: 2px; border: 1px solid var(--border-card); display: block;" />
          </td>
          <td>
            <strong>${escapeHTML(p.name)}</strong><br>
            <small style="color: var(--text-muted); font-size: 10px;">SKU: ${escapeHTML(p.sku || 'N/A')}</small>
          </td>
          <td>
            <span style="color: var(--gold-accent); font-size: 11px;">${escapeHTML(p.gender)}</span> / ${escapeHTML(p.category)}
          </td>
          <td style="font-weight: 500;">
            ${formatINR(p.price)}
          </td>
          <td>
            ${stockDisplay}
          </td>
          <td>
            ${statusBadge}
          </td>
          <td>
            <button data-action="edit" data-id="${escapeHTML(p.id)}">Edit</button>
            <button data-action="toggle" data-id="${escapeHTML(p.id)}">${(p.active === 1 || p.active === true) ? 'Hide' : 'Show'}</button>
            <button data-action="delete" data-id="${escapeHTML(p.id)}" style="color: #ef4444;">Delete</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function resetForm() {
    productForm.reset();
    editProductId.value = '';
    formHeading.textContent = 'Add New Product';
    saveBtn.textContent = 'SAVE PRODUCT';
    updateCategoryOptions();
    formFeedback.textContent = '';
    uploadStatus.textContent = '';
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', resetForm);
  }

  if (scrollToFormBtn) {
    scrollToFormBtn.addEventListener('click', () => {
      resetForm();
      formCard.scrollIntoView({ behavior: 'smooth' });
      prodName.focus();
    });
  }

  // --- Add / Update Product Submit ---
  if (productForm) {
    productForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      saveBtn.disabled = true;
      saveBtn.textContent = 'SAVING TO DATABASE...';

      const token = getToken();
      const existingId = editProductId.value;

      const payload = {
        name: prodName.value.trim(),
        sku: prodSku.value.trim().toUpperCase(),
        gender: prodGender.value,
        category: prodCategory.value,
        price: Number(prodPrice.value),
        stock: parseInt(prodStock.value, 10),
        image: prodImage.value.trim() || 'assets/chain.jpg',
        material: prodMaterial.value.trim(),
        finish: prodFinish.value.trim(),
        sizes: prodSizes.value.trim(),
        description: prodDescription.value.trim(),
        active: prodActive.value === 'true'
      };

      try {
        const url = existingId ? `/api/products/${existingId}` : '/api/products';
        const method = existingId ? 'PUT' : 'POST';

        const res = await fetch(url, {
          method,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          formFeedback.textContent = existingId 
            ? '✓ Product updated in database.' 
            : '✓ New product saved to database.';
          formFeedback.style.color = 'var(--gold-accent)';
          loadDashboardData();
          setTimeout(resetForm, 1400);
        } else {
          const errData = await res.json();
          formFeedback.textContent = errData.error || 'Failed to save product.';
          formFeedback.style.color = '#ef4444';
        }
      } catch (err) {
        formFeedback.textContent = 'Server connection error.';
        formFeedback.style.color = '#ef4444';
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = existingId ? 'UPDATE PRODUCT' : 'SAVE PRODUCT';
      }
    });
  }

  // --- Table Actions (Edit, Toggle, Delete) ---
  if (inventoryTableBody) {
    inventoryTableBody.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;

      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');
      const product = currentProducts.find(p => p.id === id);
      if (!product) return;

      const token = getToken();

      if (action === 'edit') {
        editProductId.value = product.id;
        prodName.value = product.name;
        prodSku.value = product.sku || '';
        prodGender.value = product.gender;
        updateCategoryOptions();
        prodCategory.value = product.category;
        prodPrice.value = product.price;
        prodStock.value = product.stock;
        prodImage.value = product.image;
        prodMaterial.value = product.material || '';
        prodFinish.value = product.finish || '';
        prodSizes.value = product.sizes || '';
        prodDescription.value = product.description || '';
        prodActive.value = String(product.active === 1 || product.active === true);

        formHeading.textContent = `Edit Product: ${product.name}`;
        saveBtn.textContent = 'UPDATE PRODUCT';
        formFeedback.textContent = '';
        formCard.scrollIntoView({ behavior: 'smooth' });
        prodName.focus();
      } else if (action === 'toggle') {
        try {
          const res = await fetch(`/api/products/${id}/toggle`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) loadDashboardData();
        } catch (err) {
          alert('Failed to toggle product status.');
        }
      } else if (action === 'delete') {
        if (confirm(`Delete "${product.name}" permanently from the database?`)) {
          try {
            const res = await fetch(`/api/products/${id}`, {
              method: 'DELETE',
              headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) loadDashboardData();
          } catch (err) {
            alert('Failed to delete product.');
          }
        }
      }
    });
  }

  if (filterInput) {
    filterInput.addEventListener('input', renderTable);
  }

  // Initialize
  updateCategoryOptions();
  verifySession();
});
