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

interface TwoFactorResponse {
    requires2FA: true;
    email: string;
}

interface loginDTO {
     Email : string;  Password : string;
};

type LoginResponse =
    | LoginSuccessResponse
    | TwoFactorResponse;

router.post("/", async (req, res, next ) => {

    const loginDetails: loginDTO = req.body;

    console.log(`Path:${apiClient.defaults.baseURL}`);
    const hmac = HMACsign('/api/tenant/login', JSON.stringify(req.body));
    
    try {
    if (!req.session) {
        console.error('[session] req.session is unavailable during login');
        return res.status(500).json({ success: false, message: 'Session is not initialized' });
    }

    //should return {token}
    const { data } = await apiClient.post<LoginResponse>('/api/tenant/login', req.body, {
      headers: { 
        [timestampHeaderName]: hmac.timestamp,
        [signatureHeaderName]: hmac.signature,
        'X-Forwarded-For': req.ip,
      },
    
    });

    if("requires2FA" in data)
    {
        res.json({success: false, requires2FA:  true, email: data.email })
    }
    else
    {   
       
        req.session.jwt = data.accessToken.token;
        req.session.jwtExpiresAt =  GetJwtExpiryTime(); //must be Synced with Backends Expiry time which is also 15 minutes
        req.session.refreshToken = data.refreshTokenRaw;
        res.json({ success: true });
    }

  } catch (err) { next(err); }

});

export default router;