/**
 * CAIROO — Storefront Backend Server
 * Node.js, Express and SQLite
 */

const express = require('express');
const cors = require('cors');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const multer = require('multer');

const {
  db,
  hashPassword,
  verifyPassword,
  generateSessionToken,
  validateSessionToken,
  revokeSessionToken
} = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================================================
// MIDDLEWARE
// ==========================================================================

app.use(cors());
app.use(express.json({ limit: '20kb' }));
app.use(express.urlencoded({ extended: true }));

// ==========================================================================
// STATIC FILES AND UPLOADS
// ==========================================================================

const uploadsDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use('/uploads', express.static(uploadsDir));

const frontendDir = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendDir));

// ==========================================================================
// FILE UPLOAD CONFIGURATION
// ==========================================================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
    cb(null, unique);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },

  fileFilter: (req, file, cb) => {
    const allowedExtensions = /\.(jpeg|jpg|png|webp|svg)$/i;
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/svg+xml'
    ];

    const ext = path.extname(file.originalname).toLowerCase();

    if (
      allowedExtensions.test(ext) &&
      allowedMimeTypes.includes(file.mimetype)
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WEBP, and SVG image files are allowed.'));
    }
  }
});

// ==========================================================================
// ADMIN AUTHENTICATION MIDDLEWARE
// ==========================================================================

function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Unauthorized: Missing or invalid token.'
    });
  }

  const token = authHeader.split(' ')[1];
  const session = validateSessionToken(token);

  if (!session) {
    return res.status(401).json({
      error: 'Unauthorized: Session expired or invalid.'
    });
  }

  req.admin = session;
  next();
}

// ==========================================================================
// AUTHENTICATION ROUTES
// ==========================================================================

// POST /api/auth/login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    !username.trim() ||
    !password
  ) {
    return res.status(400).json({
      error: 'Username and password are required.'
    });
  }

  const admin = db.prepare(
    'SELECT * FROM admins WHERE username = ?'
  ).get(username.trim());

  if (!admin || !verifyPassword(password, admin.salt, admin.password_hash)) {
    return res.status(401).json({
      error: 'Invalid username or password.'
    });
  }

  const token = generateSessionToken(admin.id);

  res.json({
    success: true,
    token,
    admin: {
      id: admin.id,
      username: admin.username
    }
  });
});

// GET /api/auth/me
app.get('/api/auth/me', requireAdmin, (req, res) => {
  res.json({
    authenticated: true,
    admin: {
      id: req.admin.admin_id,
      username: req.admin.username
    }
  });
});

// POST /api/auth/change-password
app.post('/api/auth/change-password', requireAdmin, (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (
    typeof currentPassword !== 'string' ||
    typeof newPassword !== 'string' ||
    newPassword.length < 6
  ) {
    return res.status(400).json({
      error: 'New password must be at least 6 characters.'
    });
  }

  const admin = db.prepare(
    'SELECT * FROM admins WHERE id = ?'
  ).get(req.admin.admin_id);

  if (
    !admin ||
    !verifyPassword(currentPassword, admin.salt, admin.password_hash)
  ) {
    return res.status(401).json({
      error: 'Current password incorrect.'
    });
  }

  const { salt, hash } = hashPassword(newPassword);

  db.prepare(`
    UPDATE admins
    SET password_hash = ?, salt = ?
    WHERE id = ?
  `).run(hash, salt, admin.id);

  res.json({
    success: true,
    message: 'Password updated successfully.'
  });
});

// POST /api/auth/logout
app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    revokeSessionToken(authHeader.split(' ')[1]);
  }

  res.json({
    success: true,
    message: 'Logged out successfully.'
  });
});

// ==========================================================================
// PRODUCT CATALOG ROUTES
// ==========================================================================

// GET /api/products
app.get('/api/products', (req, res) => {
  const { gender, category, all } = req.query;

  let query = 'SELECT * FROM products WHERE 1 = 1';
  const params = [];

  // Only admins can request inactive products.
  if (all === 'true') {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.split(' ')[1]
      : null;

    if (!validateSessionToken(token)) {
      return res.status(401).json({
        error: 'Admin authentication required.'
      });
    }
  } else {
    query += ' AND active = 1';
  }

  if (gender) {
    query += ' AND LOWER(gender) = LOWER(?)';
    params.push(gender);
  }

  if (category && category !== 'All') {
    query += ' AND LOWER(category) = LOWER(?)';
    params.push(category);
  }

  query += ' ORDER BY created_at DESC';

  const products = db.prepare(query).all(...params);
  res.json(products);
});

// GET /api/products/:id
app.get('/api/products/:id', (req, res) => {
  const product = db.prepare(
    'SELECT * FROM products WHERE id = ?'
  ).get(req.params.id);

  if (!product || product.active !== 1) {
    return res.status(404).json({
      error: 'Product not found.'
    });
  }

  res.json(product);
});

// POST /api/products
app.post('/api/products', requireAdmin, (req, res) => {
  const {
    name, sku, gender, category, price, stock,
    image, description, material, finish, sizes, active
  } = req.body;

  if (
    typeof name !== 'string' || !name.trim() ||
    typeof gender !== 'string' || !gender.trim() ||
    typeof category !== 'string' || !category.trim() ||
    price === undefined || stock === undefined
  ) {
    return res.status(400).json({
      error: 'Name, gender, category, price, and stock are required.'
    });
  }

  const numericPrice = Number(price);
  const numericStock = Number(stock);

  if (
    !Number.isFinite(numericPrice) || numericPrice < 0 ||
    !Number.isInteger(numericStock) || numericStock < 0
  ) {
    return res.status(400).json({
      error: 'Price and stock must be valid non-negative numbers.'
    });
  }

  const id = `enzo-${Date.now()}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO products (
      id, sku, name, gender, category, price, stock,
      image, description, material, finish, sizes, active, created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    typeof sku === 'string' ? sku.toUpperCase().trim() : '',
    name.trim(),
    gender.trim(),
    category.trim(),
    numericPrice,
    numericStock,
    typeof image === 'string' && image.trim()
      ? image.trim()
      : 'assets/chain.jpg',
    typeof description === 'string' ? description.trim() : '',
    typeof material === 'string' ? material.trim() : '',
    typeof finish === 'string' ? finish.trim() : '',
    typeof sizes === 'string' ? sizes.trim() : '',
    active === false || active === 'false' ? 0 : 1,
    now
  );

  const created = db.prepare(
    'SELECT * FROM products WHERE id = ?'
  ).get(id);

  res.status(201).json(created);
});

// PUT /api/products/:id
app.put('/api/products/:id', requireAdmin, (req, res) => {
  const { id } = req.params;

  const existing = db.prepare(
    'SELECT * FROM products WHERE id = ?'
  ).get(id);

  if (!existing) {
    return res.status(404).json({
      error: 'Product not found.'
    });
  }

  const {
    name, sku, gender, category, price, stock,
    image, description, material, finish, sizes, active
  } = req.body;

  const updatedPrice = price !== undefined
    ? Number(price)
    : existing.price;

  const updatedStock = stock !== undefined
    ? Number(stock)
    : existing.stock;

  if (
    !Number.isFinite(updatedPrice) || updatedPrice < 0 ||
    !Number.isInteger(updatedStock) || updatedStock < 0
  ) {
    return res.status(400).json({
      error: 'Price and stock must be valid non-negative numbers.'
    });
  }

  db.prepare(`
    UPDATE products SET
      sku = ?,
      name = ?,
      gender = ?,
      category = ?,
      price = ?,
      stock = ?,
      image = ?,
      description = ?,
      material = ?,
      finish = ?,
      sizes = ?,
      active = ?
    WHERE id = ?
  `).run(
    typeof sku === 'string' ? sku.toUpperCase().trim() : existing.sku,
    typeof name === 'string' && name.trim() ? name.trim() : existing.name,
    typeof gender === 'string' && gender.trim() ? gender.trim() : existing.gender,
    typeof category === 'string' && category.trim() ? category.trim() : existing.category,
    updatedPrice,
    updatedStock,
    typeof image === 'string' && image.trim() ? image.trim() : existing.image,
    typeof description === 'string' ? description.trim() : existing.description,
    typeof material === 'string' ? material.trim() : existing.material,
    typeof finish === 'string' ? finish.trim() : existing.finish,
    typeof sizes === 'string' ? sizes.trim() : existing.sizes,
    active !== undefined
      ? (active === true || active === 'true' || active === 1 ? 1 : 0)
      : existing.active,
    id
  );

  const updated = db.prepare(
    'SELECT * FROM products WHERE id = ?'
  ).get(id);

  res.json(updated);
});

// PATCH /api/products/:id/toggle
app.patch('/api/products/:id/toggle', requireAdmin, (req, res) => {
  const existing = db.prepare(
    'SELECT active FROM products WHERE id = ?'
  ).get(req.params.id);

  if (!existing) {
    return res.status(404).json({
      error: 'Product not found.'
    });
  }

  const newStatus = existing.active === 1 ? 0 : 1;

  db.prepare(
    'UPDATE products SET active = ? WHERE id = ?'
  ).run(newStatus, req.params.id);

  res.json({
    success: true,
    id: req.params.id,
    active: newStatus === 1
  });
});

// DELETE /api/products/:id
app.delete('/api/products/:id', requireAdmin, (req, res) => {
  const result = db.prepare(
    'DELETE FROM products WHERE id = ?'
  ).run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({
      error: 'Product not found.'
    });
  }

  res.json({
    success: true,
    message: 'Product deleted permanently.'
  });
});

// ==========================================================================
// ADMIN DASHBOARD METRICS
// ==========================================================================

app.get('/api/admin/metrics', requireAdmin, (req, res) => {
  const products = db.prepare(
    'SELECT * FROM products'
  ).all();

  const totalProducts = products.length;

  const totalUnits = products.reduce(
    (acc, product) => acc + (Number(product.stock) || 0),
    0
  );

  const lowStockCount = products.filter(
    product => Number(product.stock) <= 5
  ).length;

  const categories = new Set(
    products.map(product => `${product.gender}-${product.category}`)
  );

  res.json({
    totalProducts,
    totalUnits,
    lowStockCount,
    activeCategories: categories.size
  });
});

// ==========================================================================
// IMAGE UPLOAD
// ==========================================================================

app.post(
  '/api/upload',
  requireAdmin,
  upload.single('image'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        error: 'No image file uploaded.'
      });
    }

    const relativePath = `uploads/${req.file.filename}`;

    res.json({
      success: true,
      filePath: relativePath,
      filename: req.file.filename
    });
  }
);

// ==========================================================================
// CAIROO STORE REVIEWS
// ==========================================================================

// GET /api/reviews?page=1&limit=10
// Public: return one page of reviews plus the overall store rating.
// Rejected reviews stay hidden. Email addresses are never returned.
app.get('/api/reviews', (req, res) => {
  try {
    const requestedPage = Number.parseInt(req.query.page, 10);
    const requestedLimit = Number.parseInt(req.query.limit, 10);

    const pageSize = Number.isInteger(requestedLimit)
      ? Math.min(10, Math.max(1, requestedLimit))
      : 10;

    const safeRequestedPage = Number.isInteger(requestedPage)
      ? Math.max(1, requestedPage)
      : 1;

    const summary = db.prepare(`
      SELECT
        COUNT(*) AS total,
        ROUND(AVG(rating), 1) AS average
      FROM store_reviews
      WHERE status != 'rejected'
    `).get();

    const totalReviews = summary.total || 0;
    const totalPages = Math.max(1, Math.ceil(totalReviews / pageSize));
    const currentPage = Math.min(safeRequestedPage, totalPages);
    const offset = (currentPage - 1) * pageSize;

    const reviews = db.prepare(`
      SELECT id, reviewer_name, rating, comment, created_at
      FROM store_reviews
      WHERE status != 'rejected'
      ORDER BY created_at DESC, rowid DESC
      LIMIT ? OFFSET ?
    `).all(pageSize, offset);

    res.json({
      averageRating: summary.average || 0,
      totalReviews,
      reviews,
      currentPage,
      totalPages,
      pageSize
    });
  } catch (error) {
    console.error('Could not load reviews:', error);

    res.status(500).json({
      error: 'Could not load reviews.'
    });
  }
});

// POST /api/reviews
// Reviews publish immediately. Duplicate email addresses are allowed.
app.post('/api/reviews', (req, res) => {
  const name = typeof req.body.name === 'string'
    ? req.body.name.trim()
    : '';

  const email = typeof req.body.email === 'string'
    ? req.body.email.trim().toLowerCase()
    : '';

  const comment = typeof req.body.comment === 'string'
    ? req.body.comment.trim()
    : '';

  const rating = Number(req.body.rating);

  if (!name || name.length > 80) {
    return res.status(400).json({
      error: 'Name is required and must be at most 80 characters.'
    });
  }

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({
      error: 'Please enter a valid email address.'
    });
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({
      error: 'Rating must be between 1 and 5.'
    });
  }

  if (!comment || comment.length > 1000) {
    return res.status(400).json({
      error: 'Review is required and must be at most 1000 characters.'
    });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  try {
    db.prepare(`
      INSERT INTO store_reviews (
        id, reviewer_name, email, rating, comment,
        email_verified, status, created_at
      )
      VALUES (?, ?, ?, ?, ?, 0, 'approved', ?)
    `).run(id, name, email, rating, comment, now);

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your review is now published.'
    });
  } catch (error) {
    console.error('Review submission failed:', error);

    return res.status(500).json({
      error: 'Could not submit your review. Please try again.'
    });
  }
});

// GET /api/admin/reviews
// Protected: admin can see pending, approved and rejected reviews.
app.get('/api/admin/reviews', requireAdmin, (req, res) => {
  const reviews = db.prepare(`
    SELECT
      id, reviewer_name, email, rating, comment,
      status, created_at, moderated_at
    FROM store_reviews
    ORDER BY
      CASE status
        WHEN 'pending' THEN 0
        WHEN 'approved' THEN 1
        ELSE 2
      END,
      created_at DESC
  `).all();

  res.json(reviews);
});

// PATCH /api/admin/reviews/:id/status
// Protected: admin can approve or reject a review.
app.patch(
  '/api/admin/reviews/:id/status',
  requireAdmin,
  (req, res) => {
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        error: 'Status must be approved or rejected.'
      });
    }

    const result = db.prepare(`
      UPDATE store_reviews
      SET status = ?, moderated_at = ?
      WHERE id = ?
    `).run(status, new Date().toISOString(), req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({
        error: 'Review not found.'
      });
    }

    res.json({
      success: true,
      message: `Review ${status} successfully.`
    });
  }
);

// ==========================================================================
// ROOT PAGE
// ==========================================================================

app.get('/', (req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

// ==========================================================================
// ERROR HANDLER
// ==========================================================================

app.use((err, req, res, next) => {
  console.error('Request error:', err.message);

  if (res.headersSent) {
    return next(err);
  }

  res.status(err.status || 500).json({
    error: err.status && err.status < 500
      ? err.message
      : 'An unexpected server error occurred.'
  });
});

// ==========================================================================
// START SERVER
// ==========================================================================

app.listen(PORT, () => {
  console.log('\n======================================================');
  console.log('  CAIROO BACKEND & STOREFRONT IS LIVE');
  console.log(`  Storefront:     http://localhost:${PORT}`);
  console.log(`  Admin Portal:   http://localhost:${PORT}/admin.html`);
  console.log('======================================================\n');
});