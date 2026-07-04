const express = require('express');
const router = express.Router();
const { submitReview, getProductReviews, getUserReviews, checkCanReview, updateReview, deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.get('/product/:productId', getProductReviews);

router.use(protect);
router.post('/', submitReview);
router.get('/user', getUserReviews);
router.get('/can-review/:productId', checkCanReview);
router.put('/:id', updateReview);
router.delete('/:id', deleteReview);

module.exports = router;
