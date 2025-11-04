const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { getCart, addOrUpdateItem, removeItem } = require('../controllers/cartController');
const { validateBody } = require('../middleware/validate');
const { cartItemSchema } = require('../validators/cart');

router.get('/', auth, getCart);
router.post('/items', auth, validateBody(cartItemSchema), addOrUpdateItem);
router.delete('/items/:productId', auth, removeItem);

module.exports = router;
