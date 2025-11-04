const errorHandler = (err, req, res, next) => {
  console.error(err);
  // Joi validation errors
  if (err.isJoi) {
    return res.status(400).json({ message: err.message });
  }

  // Mongoose duplicate key
  if (err.code && err.code === 11000) {
    return res.status(400).json({ message: 'Duplicate key error', details: err.keyValue });
  }

  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  res.status(status).json({ message });
};

module.exports = { errorHandler };
