const Product = require('../models/Product');

exports.createProduct = async (req, res, next) => {
  try {
    const { name, description, price, availableStock } = req.body;
    const prod = await Product.create({ name, description, price, availableStock, reservedStock: 0 });
    res.status(201).json(prod);
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Product not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const removed = await Product.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
};

exports.listProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sortBy = 'createdAt', order = 'desc', name } = req.query;
    const skip = (Math.max(parseInt(page, 10),1)-1) * parseInt(limit, 10);
    const sort = {};
    sort[sortBy] = order === 'asc' ? 1 : -1;
    const filter = {};
    if (name) filter.name = new RegExp(name, 'i');
    const total = await Product.countDocuments(filter);
    const data = await Product.find(filter).sort(sort).skip(skip).limit(parseInt(limit,10));
    res.json({ total, page: parseInt(page,10), limit: parseInt(limit,10), data });
  } catch (err) {
    next(err);
  }
};
