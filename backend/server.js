import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { connectDB } from './db.js';
import { User } from './models/User.js';
import { History, WatchLater, Favorite, Playlist } from './models/Library.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Helper to sign JWT and set HTTP-only cookie
const sendTokenResponse = (user, statusCode, res) => {
  const token = jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET || 'framedeck_cinema_ultra_secret_jwt_key_2026',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  };

  res.cookie('token', token, cookieOptions);

  res.status(statusCode).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      preferences: user.preferences,
      createdAt: user.createdAt,
    },
  });
};

// Auth Guard Middleware
const protect = async (req, res, next) => {
  let token = req.cookies.token;

  if (!token && req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'framedeck_cinema_ultra_secret_jwt_key_2026'
    );
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token invalid or expired' });
  }
};

/* ==========================================================================
   AUTHENTICATION ENDPOINTS (/api/v1/auth)
   ========================================================================== */

// @route   POST /api/v1/auth/register
// @desc    Register new user with name, email, password into MongoDB
app.post('/api/v1/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    // Check duplicate email
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    // Create user in MongoDB
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
    });

    console.log(`[FrameDeck Auth] Registered user: ${user.email} (ID: ${user._id})`);
    sendTokenResponse(user, 201, res);
  } catch (error) {
    console.error('[FrameDeck Auth] Register error:', error);
    res.status(500).json({ message: error.message || 'Server error during registration' });
  }
});

// @route   POST /api/v1/auth/login
// @desc    Authenticate user & set token cookie
app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log(`[FrameDeck Auth] Logged in user: ${user.email}`);
    sendTokenResponse(user, 200, res);
  } catch (error) {
    console.error('[FrameDeck Auth] Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// @route   GET /api/v1/auth/me
// @desc    Get currently logged-in user profile
app.get('/api/v1/auth/me', protect, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      avatar: req.user.avatar,
      preferences: req.user.preferences,
      createdAt: req.user.createdAt,
    },
  });
});

// @route   POST /api/v1/auth/logout
// @desc    Clear auth cookie
app.post('/api/v1/auth/logout', (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true,
  });
  res.json({ success: true, message: 'Logged out successfully' });
});

// @route   POST /api/v1/auth/refresh
// @desc    Refresh session token
app.post('/api/v1/auth/refresh', protect, (req, res) => {
  sendTokenResponse(req.user, 200, res);
});

// @route   PATCH /api/v1/auth/profile
// @desc    Update user profile
app.patch('/api/v1/auth/profile', protect, async (req, res) => {
  try {
    const { name, avatar } = req.body;
    if (name) req.user.name = name;
    if (avatar !== undefined) req.user.avatar = avatar;
    await req.user.save();

    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        avatar: req.user.avatar,
        preferences: req.user.preferences,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

// @route   PATCH /api/v1/auth/change-password
// @desc    Change password
app.patch('/api/v1/auth/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to change password' });
  }
});

/* ==========================================================================
   LIBRARY & HISTORY ENDPOINTS
   ========================================================================== */

// Sync playback progress
app.post('/api/v1/history', protect, async (req, res) => {
  try {
    const { videoId, progressSeconds, duration, completed } = req.body;

    let historyItem = await History.findOne({ user: req.user._id, videoId });
    if (historyItem) {
      historyItem.progressSeconds = progressSeconds;
      historyItem.duration = duration || historyItem.duration;
      historyItem.completed = completed || false;
      historyItem.watchedAt = new Date();
      await historyItem.save();
    } else {
      historyItem = await History.create({
        user: req.user._id,
        videoId,
        progressSeconds,
        duration,
        completed,
      });
    }

    res.json({ success: true, item: historyItem });
  } catch (err) {
    res.status(500).json({ message: 'Failed to sync history' });
  }
});

// Get user history
app.get('/api/v1/history', protect, async (req, res) => {
  try {
    const items = await History.find({ user: req.user._id }).sort({ watchedAt: -1 }).limit(50);
    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch history' });
  }
});

// Get continue watching
app.get('/api/v1/history/continue-watching', protect, async (req, res) => {
  try {
    const items = await History.find({
      user: req.user._id,
      completed: false,
      progressSeconds: { $gt: 10 },
    })
      .sort({ watchedAt: -1 })
      .limit(10);
    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch continue watching' });
  }
});

// Clear history
app.delete('/api/v1/history', protect, async (req, res) => {
  try {
    await History.deleteMany({ user: req.user._id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to clear history' });
  }
});

// Delete single history item
app.delete('/api/v1/history/:id', protect, async (req, res) => {
  try {
    await History.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove history item' });
  }
});

// Favorites endpoints
app.get('/api/v1/favorites', protect, async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ favorites });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch favorites' });
  }
});

app.post('/api/v1/favorites/toggle', protect, async (req, res) => {
  try {
    const { videoId, title, channelTitle, thumbnail } = req.body;
    const existing = await Favorite.findOne({ user: req.user._id, videoId });
    if (existing) {
      await Favorite.findByIdAndDelete(existing._id);
      return res.json({ favorited: false });
    } else {
      await Favorite.create({ user: req.user._id, videoId, title, channelTitle, thumbnail });
      return res.json({ favorited: true });
    }
  } catch (err) {
    res.status(500).json({ message: 'Failed to toggle favorite' });
  }
});

// Watch Later endpoints
app.get('/api/v1/watch-later', protect, async (req, res) => {
  try {
    const items = await WatchLater.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch watch later items' });
  }
});

app.post('/api/v1/watch-later/toggle', protect, async (req, res) => {
  try {
    const { videoId, title, channelTitle, thumbnail } = req.body;
    const existing = await WatchLater.findOne({ user: req.user._id, videoId });
    if (existing) {
      await WatchLater.findByIdAndDelete(existing._id);
      return res.json({ inWatchLater: false });
    } else {
      await WatchLater.create({ user: req.user._id, videoId, title, channelTitle, thumbnail });
      return res.json({ inWatchLater: true });
    }
  } catch (err) {
    res.status(500).json({ message: 'Failed to toggle watch later' });
  }
});

// Playlists endpoints
app.get('/api/v1/playlists', protect, async (req, res) => {
  try {
    const playlists = await Playlist.find({ user: req.user._id }).sort({ updatedAt: -1 });
    res.json({ playlists });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch playlists' });
  }
});

app.post('/api/v1/playlists', protect, async (req, res) => {
  try {
    const { title, description, isPrivate } = req.body;
    const pl = await Playlist.create({
      user: req.user._id,
      title,
      description,
      isPrivate: isPrivate ?? true,
    });
    res.status(201).json(pl);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create playlist' });
  }
});

app.delete('/api/v1/playlists/:id', protect, async (req, res) => {
  try {
    await Playlist.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete playlist' });
  }
});

app.listen(PORT, () => {
  console.log(`[FrameDeck Backend] Listening on http://localhost:${PORT}`);
});
