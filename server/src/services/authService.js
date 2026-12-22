import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import RefreshToken from '../models/RefreshToken.js';
import { config } from '../config/env.js';
import AppError from '../utils/AppError.js';

const hashToken = token => crypto.createHash('sha256').update(token).digest('hex');
const publicUser = user => ({ id: user.id, name: user.name, email: user.email, role: user.role });
function accessToken(user) {
  return jwt.sign({ role: user.role }, config.accessSecret, { subject: user.id, audience: 'lms-api', issuer: 'lms', expiresIn: config.accessTtl });
}
async function issueRefresh(user) {
  const token = crypto.randomBytes(48).toString('base64url');
  await RefreshToken.create({ user: user._id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + config.refreshTtlDays * 86400000) });
  return token;
}
export async function signup(input) {
  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await User.create({ name: input.name, email: input.email, passwordHash, role: 'learner' });
  return { user: publicUser(user), accessToken: accessToken(user), refreshToken: await issueRefresh(user) };
}
export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
  if (user.status !== 'active') throw new AppError(403, 'ACCOUNT_DISABLED', 'This account is disabled');
  return { user: publicUser(user), accessToken: accessToken(user), refreshToken: await issueRefresh(user) };
}
export async function refresh(token) {
  if (!token) throw new AppError(401, 'REFRESH_REQUIRED', 'Refresh token is required');
  const tokenHash = hashToken(token);
  const stored = await RefreshToken.findOne({ tokenHash }).select('+tokenHash');
  if (!stored || stored.revokedAt || stored.expiresAt <= new Date()) throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired');
  const user = await User.findById(stored.user);
  if (!user || user.status !== 'active') throw new AppError(401, 'ACCOUNT_UNAVAILABLE', 'Account is unavailable');
  stored.revokedAt = new Date();
  await stored.save();
  return { user: publicUser(user), accessToken: accessToken(user), refreshToken: await issueRefresh(user) };
}
export async function logout(token) {
  if (token) await RefreshToken.updateOne({ tokenHash: hashToken(token), revokedAt: null }, { $set: { revokedAt: new Date() } });
}
