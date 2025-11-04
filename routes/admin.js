const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const { listAllOrders, updateOrderStatus } = require('../controllers/adminController');
const { validateBody } = require('../middleware/validate');
const Joi = require('joi');

const statusSchema = Joi.object({
  status: Joi.string().valid('SHIPPED','DELIVERED','CANCELLED', 'PAID').required()
});

router.get('/orders', auth, permit('ADMIN'), listAllOrders);
router.patch('/orders/:id/status', auth, permit('ADMIN'), validateBody(statusSchema), updateOrderStatus);

module.exports = router;
