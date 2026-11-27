import { apiClient } from '@/lib/apiClient';

export const notificationsApi = {
  getNotifications: async () => {
    try {
      const response = await apiClient.get('/notifications');
      return response.data?.notifications || response.data;
    } catch {
      return [
        {
          id: 'n1',
          title: 'New premiere from Frame Studies',
          message: 'The Philosophy of Cinematic Tension is now streaming.',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          read: false,
          type: 'channel',
          link: '/watch/L_LUpnjgPso',
        },
        {
          id: 'n2',
          title: 'Security Alert',
          message: 'Your account was accessed from a new browser session.',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          read: true,
          type: 'security',
          link: '/settings',
        },
      ];
    }
  },

  markAsRead: async (id) => {
    try {
      const response = await apiClient.patch(`/notifications/${id}/read`);
      return response.data;
    } catch {
      return { success: true };
    }
  },

  markAllAsRead: async () => {
    try {
      const response = await apiClient.post('/notifications/read-all');
      return response.data;
    } catch {
      return { success: true };
    }
  },
};
