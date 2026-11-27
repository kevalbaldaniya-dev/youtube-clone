import { AppError } from '../utils/AppError.js';

export const csrfGuard = (req, res, next) => {
  const mutatingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
  if (!mutatingMethods.includes(req.method)) {
    return next();
  }

  const requestedWith = req.headers['x-requested-with'];
  const csrfToken = req.headers['x-csrf-token'];

  if (requestedWith === 'XMLHttpRequest' || csrfToken) {
    return next();
  }

  return next(
    new AppError('Missing mutation CSRF header protection (X-Requested-With).', 403, 'CSRF_BLOCKED')
  );
};
