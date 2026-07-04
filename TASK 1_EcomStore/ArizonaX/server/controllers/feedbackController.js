const { run } = require('../config/database');

const submitFeedback = async (req, res, next) => {
  try {
    const { productId, rating, comment } = req.body;
    const userId = req.user.id;

    if (!productId || !rating) {
      res.status(400);
      return next(new Error('productId and rating are required'));
    }

    if (rating < 1 || rating > 5) {
      res.status(400);
      return next(new Error('Rating must be between 1 and 5'));
    }

    const result = await run(
      'INSERT INTO feedback (user_id, product_id, rating, comment) VALUES (?, ?, ?, ?)',
      [userId, productId, rating, comment || '']
    );

    res.status(201).json({ id: result.lastID, message: 'Feedback submitted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { submitFeedback };
