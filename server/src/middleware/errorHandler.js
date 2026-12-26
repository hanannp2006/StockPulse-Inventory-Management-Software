import { AppError } from '../utils/AppError.js';

/**
 * Centralized Express error handler translating operational, Mongoose,
 * and JWT errors into consistent JSON responses.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid ${err.path}: ${err.value}` });
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({ error: 'Validation failed', details });
  }

  // MongoDB duplicate key (e.g., email or user+sku)
  if (err.code === 11000) {
    const fields = Object.keys(err.keyPattern || {}).filter((k) => k !== 'user');
    const label = fields.length ? fields.join(', ') : 'resource';
    return res.status(409).json({ error: `Duplicate ${label} already exists` });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Invalid or expired authentication token' });
  }

  console.error('Unhandled error:', err);
  return res.status(500).json({ error: 'Internal server error' });
}
