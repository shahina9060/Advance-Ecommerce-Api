const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { checkout, payForOrder, listOrders, getOrder } = require('../controllers/orderController');

router.post('/checkout', auth, checkout);
router.post('/:id/pay', auth, payForOrder);
router.get('/', auth, listOrders);
router.get('/:id', auth, getOrder);

module.exports = router;
