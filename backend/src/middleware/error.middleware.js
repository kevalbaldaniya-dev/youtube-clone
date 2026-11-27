export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_SERVER_ERROR';
  const message = err.message || 'An unexpected server error occurred';

  // Log in development
  if (process.env.NODE_ENV !== 'test') {
    console.error(`[Error] [${req.method} ${req.url}] ${statusCode} - ${message}`);
    if (err.stack && statusCode === 500) {
      console.error(err.stack);
    }
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(err.details && { details: err.details }),
    },
  });
};
