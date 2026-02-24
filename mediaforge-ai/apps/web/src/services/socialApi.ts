import { api } from './api';

export const socialApi = {
  listAccounts: () =>
    api.get('/social/accounts').then(r => r.data.data),

  getAccount: (id: string) =>
    api.get(`/social/accounts/${id}`).then(r => r.data.data),

  connectAccount: (data: Record<string, unknown>) =>
    api.post('/social/accounts/connect', data).then(r => r.data.data),

  disconnectAccount: (id: string) =>
    api.delete(`/social/accounts/${id}`).then(r => r.data),

  schedulePost: (data: Record<string, unknown>) =>
    api.post('/social/posts/schedule', data).then(r => r.data.data),

  listScheduledPosts: (params?: { socialAccountId?: string; status?: string; from?: string; to?: string }) =>
    api.get('/social/posts/scheduled', { params }).then(r => r.data.data),

  getInbox: (params?: { platform?: string; isRead?: boolean; sentiment?: string; page?: number; limit?: number }) =>
    api.get('/social/inbox', { params }).then(r => r.data.data),

  markMessageRead: (id: string) =>
    api.patch(`/social/inbox/${id}/read`).then(r => r.data.data),
};
