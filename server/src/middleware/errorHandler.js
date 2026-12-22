export function notFound(req, res) { res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } }); }
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.status || (err.name === 'ZodError' ? 400 : err.name === 'ValidationError' ? 400 : err.code === 11000 ? 409 : 500);
  const code = err.code && typeof err.code === 'string' ? err.code : err.name === 'ZodError' ? 'VALIDATION_ERROR' : err.code === 11000 ? 'CONFLICT' : 'INTERNAL_ERROR';
  const message = status === 500 ? 'An unexpected error occurred' : err.message;
  if (status === 500) console.error(err);
  res.status(status).json({ error: { code, message } });
}
