const express = require('express');
const router = express.Router();
const { createProduct, updateProduct, deleteProduct, listProducts } = require('../controllers/productController');
const { auth, permit } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { productCreateSchema, productUpdateSchema } = require('../validators/product');

router.post('/', auth, permit('ADMIN'), validateBody(productCreateSchema), createProduct);
router.put('/:id', auth, permit('ADMIN'), validateBody(productUpdateSchema), updateProduct);
router.delete('/:id', auth, permit('ADMIN'), deleteProduct);
router.get('/', listProducts);

module.exports = router;
