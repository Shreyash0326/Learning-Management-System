import { z } from 'zod';
import * as authService from '../services/authService.js';
import AppError from '../utils/AppError.js';
import { config } from '../config/env.js';

const signupSchema = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().email().max(254), password: z.string().min(8).max(128) }).strict();
const loginSchema = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(128) }).strict();
const cookieOptions = { httpOnly: true, secure: config.cookieSecure, sameSite: 'lax', path: '/api/auth', maxAge: config.refreshTtlDays * 86400000 };
function sendSession(res, session, status = 200) {
  res.cookie('refreshToken', session.refreshToken, cookieOptions);
  res.status(status).json({ data: { user: session.user, accessToken: session.accessToken } });
}
export async function signup(req, res, next) {
  try { sendSession(res, await authService.signup(signupSchema.parse(req.body)), 201); }
  catch (err) { if (err.code === 11000) return next(new AppError(409, 'EMAIL_IN_USE', 'An account with this email already exists')); next(err); }
}
export async function login(req, res, next) { try { sendSession(res, await authService.login(loginSchema.parse(req.body))); } catch (err) { next(err); } }
export async function refresh(req, res, next) { try { sendSession(res, await authService.refresh(req.cookies.refreshToken)); } catch (err) { res.clearCookie('refreshToken', { ...cookieOptions, maxAge: undefined }); next(err); } }
export async function logout(req, res, next) { try { await authService.logout(req.cookies.refreshToken); res.clearCookie('refreshToken', { ...cookieOptions, maxAge: undefined }); res.json({ data: { message: 'Logged out' } }); } catch (err) { next(err); } }
export function me(req, res) { res.json({ data: { user: { id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role } } }); }
