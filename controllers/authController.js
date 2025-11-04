const User = require('../models/User');
const Cart = require('../models/Cart');
const jwtUtil = require('../utils/jwt');

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const user = new User({ name, email, password, role });
    await user.save();
    // create an empty cart
    await Cart.create({ userId: user._id, items: [] });
    const token = jwtUtil.sign({ id: user._id, role: user.role });
    res.status(201).json({ token, user: { id: user._id, email: user.email, name: user.name, role: user.role }});
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwtUtil.sign({ id: user._id, role: user.role });
    res.json({ token, user: { id: user._id, email: user.email, name: user.name, role: user.role }});
  } catch (err) {
    next(err);
  }
};
