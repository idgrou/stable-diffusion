import { api } from './api';

export const campaignApi = {
  create: (data: Record<string, unknown>) =>
    api.post('/campaigns', data).then(r => r.data.data),

  list: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get('/campaigns', { params }).then(r => r.data.data),

  get: (id: string) =>
    api.get(`/campaigns/${id}`).then(r => r.data.data),

  updateStatus: (id: string, status: string) =>
    api.patch(`/campaigns/${id}/status`, { status }).then(r => r.data.data),

  delete: (id: string) =>
    api.delete(`/campaigns/${id}`).then(r => r.data),
};
