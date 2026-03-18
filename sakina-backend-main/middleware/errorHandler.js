const errorHandler = (err, req, res, next) => {
  console.error(err);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    statusCode = 400;
    message = messages.join(', ');
  }

  // Mongoose Bad ObjectId (Cast Error)
  if (err.name === 'CastError') {
    statusCode = 404;
    message = "Resource not found";
  }

  // Mongoose Duplicate Key Error (e.g. existing email)
  if (err.code === 11000) {
    statusCode = 400;
    message = "Duplicate field value entered";
  }

  res.status(statusCode).json({
    success: false,
    message: message,
  });
};

module.exports = errorHandler;