import { api } from './api';

export interface GenerateContentParams {
  type: string;
  prompt: string;
  platform?: string;
  aiModel?: string;
  options?: {
    wordCount?: number;
    tone?: string;
    targetAudience?: string;
    includeHashtags?: boolean;
    includeSeo?: boolean;
    focusKeyword?: string;
    language?: string;
  };
}

export const contentApi = {
  generate: (params: GenerateContentParams) =>
    api.post('/content/generate', params).then(r => r.data.data),

  list: (params?: { type?: string; status?: string; page?: number; limit?: number; search?: string }) =>
    api.get('/content', { params }).then(r => r.data.data),

  get: (id: string) =>
    api.get(`/content/${id}`).then(r => r.data.data),

  update: (id: string, data: { title?: string; body?: string; status?: string; scheduledAt?: string }) =>
    api.put(`/content/${id}`, data).then(r => r.data.data),

  delete: (id: string) =>
    api.delete(`/content/${id}`).then(r => r.data),

  getRecommendations: (prompt: string, contentType: string) =>
    api.post('/content/recommendations', { prompt, contentType }).then(r => r.data.data),
};
