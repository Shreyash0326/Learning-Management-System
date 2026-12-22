import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

export async function authenticate(req, res, next) {
  try {
    const token = req.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (!token) throw new AppError(401, 'AUTH_REQUIRED', 'Authentication required');
    let payload;
    try { payload = jwt.verify(token, config.accessSecret, { audience: 'lms-api', issuer: 'lms' }); }
    catch { throw new AppError(401, 'INVALID_ACCESS_TOKEN', 'Access token is invalid or expired'); }
    const user = await User.findById(payload.sub).select('_id name email role status');
    if (!user || user.status !== 'active') throw new AppError(401, 'ACCOUNT_UNAVAILABLE', 'Account is unavailable');
    req.user = user;
    next();
  } catch (err) { next(err); }
}

export const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return next(new AppError(403, 'FORBIDDEN', 'You do not have permission to perform this action'));
  next();
};
