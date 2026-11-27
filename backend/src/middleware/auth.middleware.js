import mongoose from 'mongoose';

const GUEST_USER_ID = new mongoose.Types.ObjectId('000000000000000000000001');

/**
 * Attaches a default guest user context to every request so all library,
 * history, and settings endpoints work without login or registration.
 */
export const attachGuestUser = (req, res, next) => {
  req.userId = GUEST_USER_ID;
  req.user = {
    _id: GUEST_USER_ID,
    name: 'Guest',
    email: '',
    avatar: '',
  };
  next();
};
