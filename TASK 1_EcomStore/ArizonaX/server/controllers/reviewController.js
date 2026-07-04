const { get, all, run } = require('../config/database');

const submitReview = async (req, res, next) => {
  try {
    const { productId, orderId, rating, comment } = req.body;
    const userId = req.user.id;

    if (!productId || !orderId || !rating) {
      res.status(400);
      return next(new Error('productId, orderId, and rating are required'));
    }

    if (rating < 1 || rating > 5) {
      res.status(400);
      return next(new Error('Rating must be between 1 and 5'));
    }

    const order = await get('SELECT * FROM orders WHERE id = ? AND user_id = ?', [orderId, userId]);
    if (!order) {
      res.status(404);
      return next(new Error('Order not found'));
    }

    if (order.status !== 'Delivered') {
      res.status(400);
      return next(new Error('You can only review products after they have been delivered'));
    }

    const orderItem = await get('SELECT * FROM order_items WHERE order_id = ? AND product_id = ?', [orderId, productId]);
    if (!orderItem) {
      res.status(400);
      return next(new Error('Product not found in this order'));
    }

    const existing = await get('SELECT id FROM reviews WHERE user_id = ? AND product_id = ? AND order_id = ?', [userId, productId, orderId]);
    if (existing) {
      res.status(400);
      return next(new Error('You have already reviewed this product for this order'));
    }

    const result = await run(
      'INSERT INTO reviews (user_id, product_id, order_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
      [userId, productId, orderId, rating, comment || '']
    );

    const allRatings = await all('SELECT rating FROM reviews WHERE product_id = ?', [productId]);
    const avgRating = Math.round(allRatings.reduce((s, r) => s + r.rating, 0) / allRatings.length);
    const reviewCount = allRatings.length;
    await run('UPDATE products SET rating = ?, reviews = ? WHERE id = ?', [avgRating, reviewCount, productId]);

    const review = await get('SELECT * FROM reviews WHERE id = ?', [result.lastID]);
    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
};

const getProductReviews = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const reviews = await all(
      `SELECT r.id, r.rating, r.comment, r.created_at, r.user_id, r.order_id,
              u.name AS user_name
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.product_id = ?
       ORDER BY r.created_at DESC`,
      [productId]
    );

    const enriched = await Promise.all(reviews.map(async (rev) => {
      const orderItem = await get(
        'SELECT id FROM order_items WHERE order_id = ? AND product_id = ?',
        [rev.order_id, productId]
      );
      return { ...rev, verified_purchase: !!orderItem };
    }));

    res.json(enriched);
  } catch (err) {
    next(err);
  }
};

const updateReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id;

    const review = await get('SELECT * FROM reviews WHERE id = ?', [id]);
    if (!review) {
      res.status(404);
      return next(new Error('Review not found'));
    }
    if (review.user_id !== userId) {
      res.status(403);
      return next(new Error('Not authorized to edit this review'));
    }
    if (rating !== undefined && (rating < 1 || rating > 5)) {
      res.status(400);
      return next(new Error('Rating must be between 1 and 5'));
    }

    await run(
      'UPDATE reviews SET rating = ?, comment = ?, created_at = CURRENT_TIMESTAMP WHERE id = ?',
      [rating !== undefined ? rating : review.rating, comment !== undefined ? comment : review.comment, id]
    );

    const allRatings = await all('SELECT rating FROM reviews WHERE product_id = ?', [review.product_id]);
    const avgRating = Math.round(allRatings.reduce((s, r) => s + r.rating, 0) / allRatings.length);
    const reviewCount = allRatings.length;
    await run('UPDATE products SET rating = ?, reviews = ? WHERE id = ?', [avgRating, reviewCount, review.product_id]);

    const updated = await get('SELECT * FROM reviews WHERE id = ?', [id]);
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const review = await get('SELECT * FROM reviews WHERE id = ?', [id]);
    if (!review) {
      res.status(404);
      return next(new Error('Review not found'));
    }
    if (review.user_id !== userId) {
      res.status(403);
      return next(new Error('Not authorized to delete this review'));
    }

    await run('DELETE FROM reviews WHERE id = ?', [id]);

    const allRatings = await all('SELECT rating FROM reviews WHERE product_id = ?', [review.product_id]);
    if (allRatings.length > 0) {
      const avgRating = Math.round(allRatings.reduce((s, r) => s + r.rating, 0) / allRatings.length);
      await run('UPDATE products SET rating = ?, reviews = ? WHERE id = ?', [avgRating, allRatings.length, review.product_id]);
    } else {
      await run('UPDATE products SET rating = 0, reviews = 0 WHERE id = ?', [review.product_id]);
    }

    res.json({ message: 'Review deleted successfully' });
  } catch (err) {
    next(err);
  }
};

const getUserReviews = async (req, res, next) => {
  try {
    const reviews = await all(
      `SELECT r.*, p.name AS product_name, p.image AS product_image, 1 AS verified_purchase
       FROM reviews r
       JOIN products p ON p.id = r.product_id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    const feedback = await all(
      `SELECT -f.id AS id, f.user_id, f.product_id, NULL AS order_id, f.rating, f.comment, f.created_at,
              p.name AS product_name, p.image AS product_image, 1 AS verified_purchase
       FROM feedback f
       JOIN products p ON p.id = f.product_id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`,
      [req.user.id]
    );

    const merged = [...reviews, ...feedback];
    merged.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json(merged);
  } catch (err) {
    next(err);
  }
};

const checkCanReview = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const userId = req.user.id;

    const deliveredOrder = await get(
      `SELECT oi.id, oi.order_id, oi.product_id
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.user_id = ? AND oi.product_id = ? AND o.status = 'Delivered'
       LIMIT 1`,
      [userId, productId]
    );

    if (!deliveredOrder) {
      return res.json({ canReview: false, orderId: null });
    }

    const existingReview = await get(
      'SELECT id FROM reviews WHERE user_id = ? AND product_id = ? AND order_id = ?',
      [userId, productId, deliveredOrder.order_id]
    );

    const existingFeedback = await get(
      'SELECT id FROM feedback WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    );

    res.json({ canReview: !existingReview && !existingFeedback, orderId: deliveredOrder.order_id });
  } catch (err) {
    next(err);
  }
};

module.exports = { submitReview, getProductReviews, getUserReviews, checkCanReview, updateReview, deleteReview };
