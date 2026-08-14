

import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";
import { GetJwtExpiryTime } from "../services/ParseJwtExpiry";

const router = Router();

interface AccessToken {
    token: string;
}

interface LoginSuccessResponse {
    accessToken: AccessToken;
    refreshTokenRaw: string;
}

interface statusresponse
{
    [code: string]: any
}

type VerificationResponse = LoginSuccessResponse | statusresponse; 

router.post("/", async (req, res, next ) => {

    console.log(`Path:${apiClient.defaults.baseURL}`);
    const hmac = HMACsign('/api/tenant/verify-2fa', JSON.stringify(req.body));
    
    try {
    const { data } = await apiClient.post<VerificationResponse>('/api/tenant/verify-2fa', req.body, {
      headers: { 
        [timestampHeaderName]: hmac.timestamp,
        [signatureHeaderName]: hmac.signature,
        'X-Forwarded-For': req.ip,
      },
    
    });

    req.session.jwt = data.accessToken.token;
    req.session.jwtExpiresAt = GetJwtExpiryTime(); //must be Synced with Backends Expiry time which is also 15 minutes
    req.session.refreshToken = data.refreshTokenRaw;
    res.json({ success: true });
  } catch (err) { next(err); }

});

export default router;