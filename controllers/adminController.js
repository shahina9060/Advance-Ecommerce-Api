const Order = require('../models/Order');

exports.listAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (Math.max(parseInt(page,10),1)-1) * parseInt(limit,10);
    const filter = {};
    if (status) filter.status = status;
    const total = await Order.countDocuments(filter);
    const data = await Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit,10));
    res.json({ total, page: parseInt(page,10), limit: parseInt(limit,10), data });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Only allow certain transitions — basic check (could be enhanced)
    const valid = ['SHIPPED','DELIVERED','CANCELLED','PAID'];
    if (!valid.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    order.status = status;
    await order.save();
    res.json(order);
  } catch (err) {
    next(err);
  }
};
