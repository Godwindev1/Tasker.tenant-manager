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
    
     res.redirect(process.env.API_BASE_URL + '/api/tenant/google-login');

  } catch (err) { next(err); }

});

export default router;