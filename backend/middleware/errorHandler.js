/**
 * Global error handler registered last in Express.
 * Maps Mongoose/DB errors to structured JSON without exposing raw stack traces.
 */
function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors;

  if (err.name === 'ValidationError') {
    statusCode = 400;
    errors = Object.values(err.errors).map((e) => e.message);
    message = errors.join(', ');
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const fields = err.keyValue ? Object.keys(err.keyValue).join(', ') : '';
    message = fields
      ? `Duplicate value for ${fields}`
      : 'Duplicate record conflict';
  } else if (statusCode === 500) {
    message = 'Internal server error';
  }

  const payload = {
    success: false,
    message,
  };

  if (errors) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
}

module.exports = errorHandler;
