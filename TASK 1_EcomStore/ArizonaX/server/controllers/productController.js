const { get, all, run } = require('../config/database');

const getProducts = async (req, res) => {
  const search = req.query.search ? req.query.search.toLowerCase() : null;
  const category = req.query.category && req.query.category !== 'All' ? req.query.category : null;

  let query = 'SELECT id, name, description, category, price, image, images, stock, rating, reviews, featured, badge FROM products WHERE 1=1';
  const params = [];

  if (search) {
    query += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  if (category) {
    query += ' AND LOWER(TRIM(category)) = ?';
    params.push(category.toLowerCase().trim());
  }

  query += ' ORDER BY id DESC';
  const products = await all(query, params);
  res.json(products.map((p) => ({
    ...p,
    images: parseImages(p.images, p.image),
  })));
};

const parseImages = (imagesStr, fallbackImage) => {
  try {
    const parsed = JSON.parse(imagesStr || '[]');
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [fallbackImage].filter(Boolean);
  } catch {
    return [fallbackImage].filter(Boolean);
  }
};

const getProductById = async (req, res, next) => {
  const product = await get('SELECT id, name, description, category, price, image, images, stock, rating, reviews, featured, badge FROM products WHERE id = ?', [req.params.id]);
  if (product) {
    res.json({
      ...product,
      images: parseImages(product.images, product.image),
    });
  } else {
    res.status(404);
    next(new Error('Product not found'));
  }
};

const createProduct = async (req, res) => {
  const { name, category, description, image, price, stock, rating = 0, reviews = 0, featured = 0, badge = '', images } = req.body;
  const quantity = typeof stock !== 'undefined' ? stock : 0;
  const imagesJson = JSON.stringify(images && Array.isArray(images) ? images : [image].filter(Boolean));

  const result = await run(
    'INSERT INTO products (name, description, category, price, image, stock, rating, reviews, featured, badge, images) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [name, description, category, price, image, quantity, rating, reviews, featured, badge, imagesJson]
  );

  const createdProduct = await get('SELECT id, name, description, category, price, image, images, stock, rating, reviews, featured, badge FROM products WHERE id = ?', [result.lastID]);
  res.status(201).json({
    ...createdProduct,
    images: parseImages(createdProduct.images, createdProduct.image),
  });
};

const updateProduct = async (req, res, next) => {
  const existing = await get('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!existing) {
    res.status(404);
    return next(new Error('Product not found'));
  }

  const { name, category, description, image, price, stock, rating, reviews, featured, badge, countInStock, images } = req.body;
  const newStock = typeof stock !== 'undefined' ? stock : typeof countInStock !== 'undefined' ? countInStock : existing.stock;
  const updated = {
    name: name || existing.name,
    category: category || existing.category,
    description: description || existing.description,
    image: image || existing.image,
    price: typeof price !== 'undefined' ? price : existing.price,
    stock: newStock,
    rating: typeof rating !== 'undefined' ? rating : existing.rating,
    reviews: typeof reviews !== 'undefined' ? reviews : existing.reviews,
    badge: typeof badge !== 'undefined' ? badge : existing.badge,
    featured: typeof featured !== 'undefined' ? featured : existing.featured,
    images: images && Array.isArray(images) ? JSON.stringify(images) : existing.images,
  };

  await run(
    'UPDATE products SET name = ?, description = ?, category = ?, price = ?, image = ?, stock = ?, rating = ?, reviews = ?, featured = ?, badge = ?, images = ? WHERE id = ?',
    [updated.name, updated.description, updated.category, updated.price, updated.image, updated.stock, updated.rating, updated.reviews, updated.featured, updated.badge, updated.images, req.params.id]
  );

  const updatedProduct = await get('SELECT id, name, description, category, price, image, images, stock, rating, reviews, featured, badge FROM products WHERE id = ?', [req.params.id]);
  res.json({
    ...updatedProduct,
    images: parseImages(updatedProduct.images, updatedProduct.image),
  });
};

const deleteProduct = async (req, res, next) => {
  const existing = await get('SELECT id FROM products WHERE id = ?', [req.params.id]);
  if (!existing) {
    res.status(404);
    return next(new Error('Product not found'));
  }

  await run('DELETE FROM products WHERE id = ?', [req.params.id]);
  res.json({ message: 'Product removed' });
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
