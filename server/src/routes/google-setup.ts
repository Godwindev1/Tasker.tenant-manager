
import { Router } from "express";
import { apiClient } from "../services/apiclient";

interface SetupInfo
{
    TenantName: string;
    BusinessName: string;
}

class LoginSuccessResponse {
    token: string | null = null;
}

type ExchangeCodeResponse = any | LoginSuccessResponse;

const router = Router();

router.post("/", async (req, res, next ) => {
    console.log(`Path:${apiClient.defaults.baseURL}`);
    try {
    if (!req.session) {
        console.error('[session] req.session is unavailable during login');
        return res.status(500).json({ success: false, message: 'Session is not initialized' });
    }
    
    const { data } = await apiClient.post<ExchangeCodeResponse>('/api/tenant/google-setup', req.body);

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