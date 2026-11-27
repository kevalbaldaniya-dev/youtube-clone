import { apiClient } from '@/lib/apiClient';

export const CATEGORIES = [
  'All',
  'Movies',
  'Songs',
  'Entertainment',
  'News',
  'Finance',
  'Education',
  'Cinema & VFX',
  'Animation',
  'Documentary',
];

export const discoveryApi = {
  // Feed discovery: live category filtering
  getFeed: async ({ category = 'All', page = 1, limit = 24 } = {}) => {
    const response = await apiClient.get('/videos', {
      params: { category: category === 'All' ? undefined : category, page, limit },
    });
    return response.data;
  },

  // Search discovery
  searchVideos: async ({ query, category, sortBy, order, page = 1, limit = 20 }) => {
    const response = await apiClient.get('/videos/search', {
      params: { q: query, category, sortBy, order, page, limit },
    });
    return response.data;
  },

  // Single video details
  getVideoById: async (id) => {
    const response = await apiClient.get(`/videos/${id}`);
    return response.data?.video || response.data;
  },

  // Related videos
  getRelatedVideos: async (id) => {
    const response = await apiClient.get(`/videos/${id}/related`);
    return response.data?.videos || response.data;
  },
};
