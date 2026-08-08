// tokenManager.ts
import { Request } from 'express';
import { apiClient } from './apiclient';
import { HMACsign, signatureHeaderName, timestampHeaderName } from './HMACSHA256Helper';

export async function ensureFreshAccessToken(req: Request): Promise<string> {
  const { jwt, jwtExpiresAt, refreshToken } = req.session;

  if (!jwt || !refreshToken) {
    throw new Error('NO_SESSION');
  }

  const isExpiringSoon = !jwtExpiresAt || Date.now() > jwtExpiresAt - 60_000; // 1min buffer
  if (!isExpiringSoon) return jwt;

  try {
  const hmac = HMACsign('/api/tenant/refresh', JSON.stringify({ refreshToken }));

  const { data } = await apiClient.post('api/tenant/refresh', { refreshToken }, {
    headers: {
      [timestampHeaderName]: hmac.timestamp,
      [signatureHeaderName]: hmac.signature
    }
  });

    req.session.jwt = data.accessToken.token;
    req.session.jwtExpiresAt = Date.now() + 15 * 60_000;
    req.session.refreshToken = data.refreshToken;
    return req.session.jwt ?? "";
  } catch {
    req.session.destroy(() => {});
    throw new Error('REFRESH_FAILED');
  }
}