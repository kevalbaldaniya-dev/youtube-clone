import axios from 'axios';

// Base API URL default to /api/v1 for proxying to backend
const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add X-Requested-With header on state-changing requests
apiClient.interceptors.request.use(
  (config) => {
    const stateChangingMethods = ['post', 'put', 'patch', 'delete'];
    if (config.method && stateChangingMethods.includes(config.method.toLowerCase())) {
      config.headers['X-Requested-With'] = 'XMLHttpRequest';
    }
    return config;
  },
  (error) => Promise.reject(error)
);
