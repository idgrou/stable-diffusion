import { api } from './api';

export const authApi = {
  register: (data: { email: string; password: string; name: string; organizationName: string }) =>
    api.post('/auth/register', data).then(r => r.data.data),

  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data).then(r => r.data.data),

  logout: () =>
    api.post('/auth/logout').then(r => r.data),

  me: () =>
    api.get('/auth/me').then(r => r.data.data),

  refreshTokens: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }).then(r => r.data.data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post('/auth/change-password', data).then(r => r.data),
};
