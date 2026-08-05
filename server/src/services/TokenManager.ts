// tokenManager.ts
import { Request } from 'express';
import { apiClient } from './apiclient';

export async function ensureFreshAccessToken(req: Request): Promise<string> {
  const { jwt, jwtExpiresAt, refreshToken } = req.session;

  if (!jwt || !refreshToken) {
    throw new Error('NO_SESSION');
  }

  const isExpiringSoon = !jwtExpiresAt || Date.now() > jwtExpiresAt - 60_000; // 1min buffer
  if (!isExpiringSoon) return jwt;

  try {
    const { data } = await apiClient.post('/auth/refresh', { refreshToken });
    req.session.jwt = data.accessToken.token;
    req.session.jwtExpiresAt = Date.now() + 15 * 60_000;
    req.session.refreshToken = data.refreshToken;
    return req.session.jwt ?? "";
  } catch {
    req.session.destroy(() => {});
    throw new Error('REFRESH_FAILED');
  }
}