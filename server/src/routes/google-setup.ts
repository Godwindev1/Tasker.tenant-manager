
import { Router } from "express";
import { apiClient } from "../services/apiclient";

interface SetupInfo
{
    TenantName: string;
    BusinessName: string;
}



const router = Router();

router.post("/", async (req, res, next ) => {
    console.log(`Path:${apiClient.defaults.baseURL}`);
    try {
    if (!req.session) {
        console.error('[session] req.session is unavailable during login');
        return res.status(500).json({ success: false, message: 'Session is not initialized' });
    }

    //console.log("request cookies: ",  req.headers.cookie);
    
    const response  = await apiClient.post('/api/tenant/google-setup', req.body, {
         headers: { Cookie: req.headers.cookie ?? '' }
    });
    
    //NOTE: Google Setup would not Call and would redirect to an https version of the endpoint if we do not use https
    //console.log("setup response", response.headers.toString());
    res.status(200).json({ success: true });

  } catch (err : any) {
    if (err.response?.status === 409) {
        return res.status(200).json({ success: true });
    }
     next(err);
  }

});

export default router;