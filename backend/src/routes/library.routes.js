import { Router } from 'express';
import { historyService } from '../services/history.service.js';
import { libraryService } from '../services/library.service.js';
import { csrfGuard } from '../middleware/csrf.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// WATCH HISTORY
router.post(
  '/history',
  csrfGuard,
  asyncHandler(async (req, res) => {
    const { videoId, progressSeconds, duration, completed, title, channelTitle, thumbnail } = req.body;
    const history = await historyService.recordProgress(req.userId, {
      videoId,
      lastPositionSec: progressSeconds,
      duration,
      completed,
      title,
      channelTitle,
      thumbnail,
    });
    res.json({ success: true, history });
  })
);

router.get(
  '/history',
  asyncHandler(async (req, res) => {
    const { page, limit, search } = req.query;
    const data = await historyService.getHistory(req.userId, { page: Number(page) || 1, limit: Number(limit) || 20, search });
    res.json({ success: true, ...data });
  })
);

router.get(
  '/history/continue-watching',
  asyncHandler(async (req, res) => {
    const items = await historyService.getContinueWatching(req.userId);
    res.json({ success: true, items });
  })
);

router.delete(
  '/history/:id',
  csrfGuard,
  asyncHandler(async (req, res) => {
    await historyService.deleteItem(req.userId, req.params.id);
    res.json({ success: true, message: 'Item deleted' });
  })
);

router.delete(
  '/history',
  csrfGuard,
  asyncHandler(async (req, res) => {
    await historyService.clearHistory(req.userId);
    res.json({ success: true, message: 'History cleared' });
  })
);

// WATCH LATER
router.get(
  '/watch-later',
  asyncHandler(async (req, res) => {
    const items = await libraryService.getWatchLater(req.userId);
    res.json({ success: true, items });
  })
);

router.post(
  '/watch-later/toggle',
  csrfGuard,
  asyncHandler(async (req, res) => {
    const result = await libraryService.toggleWatchLater(req.userId, req.body);
    res.json({ success: true, ...result });
  })
);

// FAVORITES
router.get(
  '/favorites',
  asyncHandler(async (req, res) => {
    const favorites = await libraryService.getFavorites(req.userId);
    res.json({ success: true, favorites });
  })
);

router.post(
  '/favorites/toggle',
  csrfGuard,
  asyncHandler(async (req, res) => {
    const result = await libraryService.toggleFavorite(req.userId, req.body);
    res.json({ success: true, ...result });
  })
);

// PLAYLISTS
router.get(
  '/playlists',
  asyncHandler(async (req, res) => {
    const playlists = await libraryService.getPlaylists(req.userId);
    res.json({ success: true, playlists });
  })
);

router.post(
  '/playlists',
  csrfGuard,
  asyncHandler(async (req, res) => {
    const playlist = await libraryService.createPlaylist(req.userId, req.body);
    res.status(201).json({ success: true, playlist });
  })
);

router.delete(
  '/playlists/:id',
  csrfGuard,
  asyncHandler(async (req, res) => {
    await libraryService.deletePlaylist(req.userId, req.params.id);
    res.json({ success: true, message: 'Playlist deleted' });
  })
);

router.post(
  '/playlists/:id/items',
  csrfGuard,
  asyncHandler(async (req, res) => {
    const playlist = await libraryService.addToPlaylist(req.userId, req.params.id, req.body);
    res.json({ success: true, playlist });
  })
);

router.delete(
  '/playlists/:id/items/:itemId',
  csrfGuard,
  asyncHandler(async (req, res) => {
    const playlist = await libraryService.removeFromPlaylist(req.userId, req.params.id, req.params.itemId);
    res.json({ success: true, playlist });
  })
);

// NOTIFICATIONS
router.get(
  '/notifications',
  asyncHandler(async (req, res) => {
    const notifications = await libraryService.getNotifications(req.userId);
    res.json({ success: true, notifications });
  })
);

router.patch(
  '/notifications/:id/read',
  csrfGuard,
  asyncHandler(async (req, res) => {
    await libraryService.markNotificationRead(req.userId, req.params.id);
    res.json({ success: true });
  })
);

router.post(
  '/notifications/read-all',
  csrfGuard,
  asyncHandler(async (req, res) => {
    await libraryService.markAllNotificationsRead(req.userId);
    res.json({ success: true });
  })
);

// USER SETTINGS
router.get(
  '/settings',
  asyncHandler(async (req, res) => {
    const settings = await libraryService.getUserSettings(req.userId);
    res.json({ success: true, settings });
  })
);

router.patch(
  '/settings',
  csrfGuard,
  asyncHandler(async (req, res) => {
    const settings = await libraryService.updateUserSettings(req.userId, req.body);
    res.json({ success: true, settings });
  })
);

export default router;
