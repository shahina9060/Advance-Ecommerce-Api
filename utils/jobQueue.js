const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// jobs: { type, payload }
const jobQueue = [];
let isProcessing = false;

function enqueueJob(type, payload, delayMs = 0) {
  if (delayMs && delayMs > 0) {
    setTimeout(() => {
      jobQueue.push({ type, payload });
      processQueue();
    }, delayMs);
  } else {
    jobQueue.push({ type, payload });
    processQueue();
  }
}

// worker that processes queue
async function processQueue() {
  if (isProcessing) return;
  isProcessing = true;
  while (jobQueue.length > 0) {
    const job = jobQueue.shift();
    try {
      await handleJob(job);
    } catch (err) {
      console.error('Job processing error', err);
    }
  }
  isProcessing = false;
}

async function handleJob(job) {
  const { type, payload } = job;
  console.log('Processing job', type, payload);
  if (type === 'sendEmail') {
    // simulate send email
    const user = await User.findById(payload.userId);
    // In real system we'd call an email service like SES/SendGrid
    console.log(`Simulated email: Sent order confirmation to ${user?.email} for order ${payload.orderId}`);
  } else if (type === 'expireOrder') {
    // If still PENDING_PAYMENT, cancel and release reserved stock
    const order = await Order.findById(payload.orderId);
    if (!order) {
      console.log('Order not found for expiry job', payload.orderId);
      return;
    }
    if (order.status === 'PENDING_PAYMENT') {
      // release reserved stock
      for (const it of order.items) {
        await Product.updateOne(
          { _id: it.productId },
          { $inc: { reservedStock: -it.quantity, availableStock: it.quantity } }
        );
      }
      order.status = 'CANCELLED';
      await order.save();
      console.log(`Order ${order._id} expired and cancelled; reserved stock returned`);
    } else {
      console.log(`Order ${order._id} is ${order.status}, no expiry action`);
    }
  } else {
    console.log('Unknown job type', type);
  }
}

function startQueueWorker() {
  // nothing fancy — worker will be invoked when jobs arrive via processQueue
  console.log('Job queue worker started (in-memory demo)');
}

module.exports = { enqueueJob, startQueueWorker };
