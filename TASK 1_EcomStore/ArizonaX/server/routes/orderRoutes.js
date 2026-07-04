const express = require('express');
const router = express.Router();
const { placeOrder, getOrderHistory, updateOrderStatus } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/', placeOrder);
router.get('/', getOrderHistory);
router.post('/place', placeOrder);
router.get('/history', getOrderHistory);
router.patch('/:id/status', updateOrderStatus);

module.exports = router;
