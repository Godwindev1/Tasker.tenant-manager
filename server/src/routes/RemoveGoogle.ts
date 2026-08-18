import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

//TODO: INPUT VALIDATION FOR ALL ROUTES WITH ZOD not implemented As of august 2nd 2026

const router = Router();

router.post("/", async (req, res, next ) => {
    console.log(`Path:${apiClient.defaults.baseURL}`);
    const hmac = HMACsign('/api/tenant/Remove-google', '');
    const token = req.session.jwt;
    try {
    if (!req.session) {
        console.error('[session] req.session is unavailable during login');
        return res.status(500).json({ success: false, message: 'Session is not initialized' });
    }
    
    const { data } = await apiClient.post('/api/tenant/Remove-google', '', {
        headers: { 
          Authorization: `Bearer ${token}`,
          [timestampHeaderName]: hmac.timestamp,
          [signatureHeaderName]: hmac.signature
        },
            
    });

  } catch (err) { next(err); }

});

export default router;