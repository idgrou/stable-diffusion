import { api } from './api';

export const analyticsApi = {
  getDashboard: (period?: string) =>
    api.get('/analytics/dashboard', { params: { period } }).then(r => r.data.data),

  getPlatforms: () =>
    api.get('/analytics/platforms').then(r => r.data.data),

  getTimeSeries: (metric?: string, days?: number) =>
    api.get('/analytics/timeseries', { params: { metric, days } }).then(r => r.data.data),

  getTopContent: (limit?: number) =>
    api.get('/analytics/top-content', { params: { limit } }).then(r => r.data.data),

  getContentStats: () =>
    api.get('/analytics/content-stats').then(r => r.data.data),

  getUsage: () =>
    api.get('/analytics/usage').then(r => r.data.data),
};
