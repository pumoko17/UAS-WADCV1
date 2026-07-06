const { logger } = require('../config/logger');
const { errorResponse } = require('../utils/response');
const { AppError, NotFoundError, UnauthorizedError } = require('../utils/errors');

const errorHandler = (err, req, res, next) => {
  logger.error({
    message: err.message,
    stack: err.stack,
    method: req.method,
    url: req.url,
    ip: req.ip,
  });

  let error = { ...err };
  error.message = err.message;

  // Prisma unique constraint error
  if (err.code === 'P2002') {
    const message = 'Duplicate field value entered';
    error = new AppError(message, 409);
  }

  // Prisma record not found
  if (err.code === 'P2025') {
    const message = 'Record not found';
    error = new NotFoundError(message);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = new UnauthorizedError(message);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = new UnauthorizedError(message);
  }

  // Default to 500
  const statusCode = error.statusCode || 500;
  const message = error.isOperational ? error.message : 'Internal server error';

  return errorResponse(res, message, statusCode);
};

module.exports = errorHandler;
