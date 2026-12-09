// tokenManager.ts
import { Request } from 'express';
import { apiClient } from './apiclient';
import { HMACsign, signatureHeaderName, timestampHeaderName } from './HMACSHA256Helper';
import { GetJwtExpiryTime } from './ParseJwtExpiry';

interface AccessToken {
    token: string;
}

interface LoginSuccessResponse {
    accessToken: AccessToken;
    refreshTokenRaw: string;
}

export async function ensureFreshAccessToken(req: Request): Promise<string> {
  const { jwt, jwtExpiresAt, refreshToken } = req.session;
  
  if (!jwt || !refreshToken) {
    throw new Error('NO_SESSION');
  }

  //THIS PART BLOCKS THE CODE FROM CALLING REFRESH WHEN THE API RETURNS A JWT WITH LESS TIME THAN 15minutes
  const isExpiringSoon = !jwtExpiresAt || Date.now() > jwtExpiresAt - 60_000; // 1min buffer
  if (!isExpiringSoon) return jwt;

  try {
  const hmac = HMACsign('/api/tenant/refresh', JSON.stringify({ refreshToken }));

  const { data } = await apiClient.post<LoginSuccessResponse>('api/tenant/refresh', { refreshToken }, {
    headers: {
      [timestampHeaderName]: hmac.timestamp,
      [signatureHeaderName]: hmac.signature
    }
  });

  console.log("Results", data);

    req.session.jwt = data.accessToken.token;
    req.session.jwtExpiresAt = GetJwtExpiryTime();
    req.session.refreshToken = data.refreshTokenRaw;
    return req.session.jwt ?? "";
  } catch {
    req.session.destroy(() => {});
    throw new Error('REFRESH_FAILED');
  }
}