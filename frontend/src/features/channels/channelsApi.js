import { apiClient } from '@/lib/apiClient';

export const channelsApi = {
  getChannel: async (channelId) => {
    try {
      const response = await apiClient.get(`/channels/${channelId}`);
      return response.data?.channel || response.data;
    } catch {
      return {
        id: channelId,
        title: 'Cinema Visionaries',
        handle: '@cinemavisionaries',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        banner: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1600&auto=format&fit=crop&q=80',
        subscribers: '1.45M',
        description: 'Dedicated to studying the world greatest auteurs, film aesthetics, lighting setups, and camera movements.',
        joinedDate: 'Joined Oct 2020',
        isSubscribed: false,
      };
    }
  },

  getChannelVideos: async (channelId) => {
    try {
      const response = await apiClient.get(`/channels/${channelId}/videos`);
      return response.data?.videos || response.data;
    } catch {
      return [
        {
          id: 'dQw4w9WgXcQ',
          title: 'The Visual Geometry of Stanley Kubrick',
          duration: 'PT15M20S',
          viewCount: 420000,
          publishedAt: '2024-06-12T10:00:00Z',
          thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=800&auto=format&fit=crop&q=80',
        },
        {
          id: 'L_LUpnjgPso',
          title: 'How Fincher Uses Moving Camera to Show Psychology',
          duration: 'PT12M05S',
          viewCount: 310500,
          publishedAt: '2024-07-04T12:00:00Z',
          thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80',
        },
      ];
    }
  },

  toggleSubscribe: async (channelId) => {
    try {
      const response = await apiClient.post(`/channels/${channelId}/subscribe`);
      return response.data;
    } catch {
      return { subscribed: true };
    }
  },
};
