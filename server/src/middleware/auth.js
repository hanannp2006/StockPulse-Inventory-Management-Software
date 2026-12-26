import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const getJwtSecret = () => process.env.JWT_SECRET || 'dev_fallback_secret_change_me';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new AppError('Authentication required', 401);
  }

  const token = header.split(' ')[1];
  const payload = jwt.verify(token, getJwtSecret());

  const user = await User.findById(payload.sub).select('-passwordHash');
  if (!user) {
    throw new AppError('User no longer exists', 401);
  }

  req.user = user;
  next();
});
