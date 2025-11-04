const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Payment = require('../models/Payment');
const { enqueueJob } = require('../utils/jobQueue');

const PAYMENT_TIMEOUT_MINUTES = parseInt(process.env.ORDER_PAYMENT_TIMEOUT_MINUTES || '15', 10);

exports.checkout = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    // load cart
    const cart = await Cart.findOne({ userId: req.user._id }).session(session);
    if (!cart || cart.items.length === 0) {
      throw { status: 400, message: 'Cart is empty' };
    }

    // Build order items with price and check stock
    const orderItems = [];
    for (const it of cart.items) {
      const product = await Product.findById(it.productId).session(session);
      if (!product) throw { status: 400, message: `Product not found: ${it.productId}` };
      if (product.availableStock < it.quantity) {
        throw { status: 400, message: `Insufficient stock for product ${product.name}` };
      }
      // reserve stock: move from available -> reserved (atomic via session)
      const upd = await Product.updateOne(
        { _id: product._id, availableStock: { $gte: it.quantity } },
        { $inc: { availableStock: -it.quantity, reservedStock: it.quantity } }
      ).session(session);
      if (upd.modifiedCount === 0) {
        throw { status: 400, message: `Failed to reserve stock for ${product.name}` };
      }

      orderItems.push({
        productId: product._id,
        quantity: it.quantity,
        priceAtPurchase: product.price
      });
    }

    // Compute total
    const totalAmount = orderItems.reduce((s, i) => s + (i.priceAtPurchase * i.quantity), 0);

    // create order with PENDING_PAYMENT and paymentTimeoutAt
    const expiresAt = new Date(Date.now() + PAYMENT_TIMEOUT_MINUTES * 60 * 1000);
    const order = await Order.create([{
      userId: req.user._id,
      items: orderItems,
      totalAmount,
      status: 'PENDING_PAYMENT',
      paymentTimeoutAt: expiresAt
    }], { session });

    // clear user's cart
    await Cart.updateOne({ userId: req.user._id }, { items: [] }).session(session);

    await session.commitTransaction();
    session.endSession();

    // enqueue a delayed job to auto-cancel if not paid within payment window
    enqueueJob('expireOrder', { orderId: order[0]._id }, PAYMENT_TIMEOUT_MINUTES * 60 * 1000);

    res.status(201).json({ order: order[0] });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
};

exports.payForOrder = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const orderId = req.params.id;
    const order = await Order.findById(orderId).session(session);
    if (!order) throw { status: 404, message: 'Order not found' };
    if (!order.userId.equals(req.user._id)) throw { status: 403, message: 'Forbidden' };
    if (order.status !== 'PENDING_PAYMENT') throw { status: 400, message: `Order is not pending payment` };

    // Mock payment process - in real life integrate with payment gateway
    const mockTransactionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2,6)}`;
    const payment = await Payment.create([{
      orderId: order._id,
      transactionId: mockTransactionId,
      amount: order.totalAmount,
      status: 'SUCCESS'
    }], { session });

    // finalize order: set status PAID, and reduce reservedStock for each product (release reserved)
    for (const it of order.items) {
      const prod = await Product.findById(it.productId).session(session);
      if (!prod) throw { status: 400, message: `Product not found during payment finalization` };
      if (prod.reservedStock < it.quantity) {
        throw { status: 400, message: `Reserved stock inconsistent for product ${prod.name}` };
      }
      // subtract reservedStock, do not add to available (makes stock permanently sold)
      const upd = await Product.updateOne(
        { _id: prod._id, reservedStock: { $gte: it.quantity } },
        { $inc: { reservedStock: -it.quantity } }
      ).session(session);
      if (upd.modifiedCount === 0) {
        throw { status: 400, message: `Failed to finalize stock for ${prod.name}` };
      }
    }

    order.status = 'PAID';
    await order.save({ session });

    await session.commitTransaction();
    session.endSession();

    // dispatch async job to send confirmation email
    enqueueJob('sendEmail', { userId: req.user._id, orderId: order._id }, 0);

    res.json({ message: 'Payment succeeded and order finalized', order });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
};

exports.listOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Math.max(parseInt(page,10),1)-1) * parseInt(limit,10);
    const total = await Order.countDocuments({ userId: req.user._id });
    const data = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit,10));
    res.json({ total, page: parseInt(page,10), limit: parseInt(limit,10), data });
  } catch (err) {
    next(err);
  }
};

exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!order.userId.equals(req.user._id)) return res.status(403).json({ message: 'Forbidden' });
    res.json(order);
  } catch (err) {
    next(err);
  }
};
