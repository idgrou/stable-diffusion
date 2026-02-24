import { api } from './api';

export const agentApi = {
  create: (data: Record<string, unknown>) =>
    api.post('/agents', data).then(r => r.data.data),

  list: () =>
    api.get('/agents').then(r => r.data.data),

  get: (id: string) =>
    api.get(`/agents/${id}`).then(r => r.data.data),

  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/agents/${id}`, data).then(r => r.data.data),

  start: (id: string) =>
    api.post(`/agents/${id}/start`).then(r => r.data.data),

  pause: (id: string) =>
    api.post(`/agents/${id}/pause`).then(r => r.data.data),

  stop: (id: string) =>
    api.post(`/agents/${id}/stop`).then(r => r.data.data),

  delete: (id: string) =>
    api.delete(`/agents/${id}`).then(r => r.data),

  getLogs: (id: string, params?: { page?: number; limit?: number }) =>
    api.get(`/agents/${id}/logs`, { params }).then(r => r.data.data),
};
