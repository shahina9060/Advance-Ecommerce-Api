const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, index: true },
  description: { type: String },
  price: { type: Number, required: true },
  // We'll track availableStock and reservedStock
  availableStock: { type: Number, required: true, min: 0 },
  reservedStock: { type: Number, required: true, default: 0, min: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
