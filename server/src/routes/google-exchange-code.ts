
import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

//TODO: INPUT VALIDATION FOR ALL ROUTES WITH ZOD not implemented As of august 2nd 2026
interface ExchangeCodeDto
{
    code: string;
}

interface BadRequest
{
    [code: string]: any
}

class LoginSuccessResponse {
    token: string | null = null;
}

type ExchangeCodeResponse = BadRequest | LoginSuccessResponse;

const router = Router();

router.post("/", async (req, res, next ) => {
    console.log(`Path:${apiClient.defaults.baseURL}`);
    const hmac = HMACsign('/api/tenant/exchange-code', JSON.stringify(req.body));

    try {
    if (!req.session) {
        console.error('[session] req.session is unavailable during login');
        return res.status(500).json({ success: false, message: 'Session is not initialized' });
    }
    
    const { data } = await apiClient.post<ExchangeCodeResponse>('/api/tenant/exchange-code', req.body, {
        headers: { 
          [timestampHeaderName]: hmac.timestamp,
          [signatureHeaderName]: hmac.signature
        },
            
    });

    if(data.token != null)
    {
        req.session.jwt = data.token;
        res.json({success: true});
    }
    else
    {
        res.json({success: false});
    }

  } catch (err) { next(err); }

});

export default router;