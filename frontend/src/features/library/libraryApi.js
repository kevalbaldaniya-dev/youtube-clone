import { apiClient } from '@/lib/apiClient';

export const libraryApi = {
  // Watch History
  getHistory: async ({ page = 1, limit = 20, search = '' } = {}) => {
    try {
      const response = await apiClient.get('/history', {
        params: { page, limit, search },
      });
      return response.data;
    } catch {
      return {
        items: [
          {
            id: 'h1',
            videoId: 'dQw4w9WgXcQ',
            title: 'Interstellar — Building the Black Hole Gargantua (Official VFX Breakdown)',
            channelTitle: 'Warner Bros. Cinema Lab',
            thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=800&auto=format&fit=crop&q=80',
            duration: 862,
            progressSeconds: 430,
            watchedAt: new Date().toISOString(),
          },
          {
            id: 'h2',
            videoId: 'L_LUpnjgPso',
            title: 'Blade Runner 2049 — The Mastery of Roger Deakins Cinematography',
            channelTitle: 'Frame Studies',
            thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80',
            duration: 1125,
            progressSeconds: 980,
            watchedAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ],
        total: 2,
      };
    }
  },

  // Record playback progress in history
  syncProgress: async ({ videoId, progressSeconds, duration, completed = false }) => {
    try {
      const response = await apiClient.post('/history', {
        videoId,
        progressSeconds: Math.floor(progressSeconds),
        duration: Math.floor(duration),
        completed,
      });
      return response.data;
    } catch (err) {
      // Silent sync fallback
      return { success: true };
    }
  },

  // Remove single history item
  removeHistoryItem: async (historyId) => {
    const response = await apiClient.delete(`/history/${historyId}`);
    return response.data;
  },

  // Clear all history
  clearHistory: async () => {
    const response = await apiClient.delete('/history');
    return response.data;
  },

  // Continue Watching list
  getContinueWatching: async () => {
    try {
      const response = await apiClient.get('/history/continue-watching');
      return response.data?.items || response.data;
    } catch {
      return [
        {
          id: 'cw1',
          videoId: 'dQw4w9WgXcQ',
          title: 'Interstellar — Building the Black Hole Gargantua',
          channelTitle: 'Warner Bros. Cinema Lab',
          thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=800&auto=format&fit=crop&q=80',
          duration: 862,
          progressSeconds: 430,
        },
      ];
    }
  },

  // Favorites (Application-side only)
  getFavorites: async () => {
    try {
      const response = await apiClient.get('/favorites');
      return response.data?.favorites || response.data;
    } catch {
      return [];
    }
  },

  toggleFavorite: async (video) => {
    try {
      const response = await apiClient.post('/favorites/toggle', {
        videoId: video.id || video.videoId,
        title: video.title,
        channelTitle: video.channelTitle,
        thumbnail: video.thumbnail,
      });
      return response.data;
    } catch {
      return { favorited: true };
    }
  },

  // Watch Later
  getWatchLater: async () => {
    try {
      const response = await apiClient.get('/watch-later');
      return response.data?.items || response.data;
    } catch {
      return [];
    }
  },

  toggleWatchLater: async (video) => {
    try {
      const response = await apiClient.post('/watch-later/toggle', {
        videoId: video.id || video.videoId,
        title: video.title,
        channelTitle: video.channelTitle,
        thumbnail: video.thumbnail,
      });
      return response.data;
    } catch {
      return { inWatchLater: true };
    }
  },

  // Playlists
  getPlaylists: async () => {
    try {
      const response = await apiClient.get('/playlists');
      return response.data?.playlists || response.data;
    } catch {
      return [
        {
          id: 'pl-1',
          title: 'Cinematography Masterclass',
          description: 'Essential lessons on composition and lighting',
          itemCount: 4,
          updatedAt: new Date().toISOString(),
          isPrivate: true,
        },
      ];
    }
  },

  createPlaylist: async (data) => {
    const response = await apiClient.post('/playlists', data);
    return response.data;
  },

  deletePlaylist: async (playlistId) => {
    const response = await apiClient.delete(`/playlists/${playlistId}`);
    return response.data;
  },

  addToPlaylist: async ({ playlistId, videoId, title, thumbnail, channelTitle }) => {
    const response = await apiClient.post(`/playlists/${playlistId}/items`, {
      videoId,
      title,
      thumbnail,
      channelTitle,
    });
    return response.data;
  },

  removeFromPlaylist: async ({ playlistId, itemId }) => {
    const response = await apiClient.delete(`/playlists/${playlistId}/items/${itemId}`);
    return response.data;
  },
};
