
import { Router } from "express";
import { apiClient } from "../services/apiclient";

interface SetupInfo
{
    TenantName: string;
    BusinessName: string;
}

const frontend_login_route = process.env.frontend_login_route;


const router = Router();

router.post("/", async (req, res, next ) => {
    console.log(`Path:${apiClient.defaults.baseURL}`);
    try {
    if (!req.session) {
        console.error('[session] req.session is unavailable during login');
        return res.status(500).json({ success: false, message: 'Session is not initialized' });
    }
    
    const response  = await apiClient.post('/api/tenant/google-setup', req.body);
    
    res.redirect(frontend_login_route ?? "");

  } catch (err) { next(err); }

});

export default router;