import { Router } from "express";
import { apiClient } from "../services/apiclient";

const router = Router();

router.get("/", async (req, res, next ) => {
    console.log(`Path:${apiClient.defaults.baseURL}`);

    try {
    if (!req.session) {
        console.error('[session] req.session is unavailable during login');
        return res.status(500).json({ success: false, message: 'Session is not initialized' });
    }
    
    const response = await apiClient.get('/api/tenant/google-login');
    const googleRedirectUrl = response.headers['location'];

    if (!googleRedirectUrl) {
        return res.status(500).json({ success: false, message: 'No redirect location returned from backend' });
    }

    return res.status(200).json({ url: googleRedirectUrl });

  } catch (err) { next(err); }

});

export default router;