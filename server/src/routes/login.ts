import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

const router = Router();

interface LoginSuccessResponse {
    token: string;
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
        [signatureHeaderName]: hmac.signature
      },
    
    });

    if("requires2FA" in data)
    {
        req.session.pending2FAemail = data.email;
        res.json({success: false, requires2FA:  true, })
    }
    else
    {
        req.session.jwt = data.token;
        res.json({ success: true });
    }

  } catch (err) { next(err); }

});

export default router;