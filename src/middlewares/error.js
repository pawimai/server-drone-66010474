import createError from 'http-errors';

export function errorHandler(err, _req, res, _next) {
  const httpErr = createError.isHttpError(err) ? err : createError(500, err.message || 'Internal Error');
  const status = httpErr.status || 500;

  res.status(status).json({
    error: httpErr.message,
    ...(process.env.NODE_ENV !== 'production' ? { stack: err.stack } : {})
  });
}
