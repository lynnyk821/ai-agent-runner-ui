import axios from 'axios';
import { useNotificationStore } from '../stores/notificationStore.ts';

export const apiClient = axios.create({
  baseURL: '',
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Request failed';
    useNotificationStore.getState().add('error', message);
    return Promise.reject(error);
  },
);
