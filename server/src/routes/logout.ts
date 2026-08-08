import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

const router = Router();

router.post("/", async (req, res, next ) => {

    console.log(`Path:${apiClient.defaults.baseURL}`);
    const hmac = HMACsign('/api/tenant/logout', JSON.stringify({ refreshToken: req.session.refreshToken }));
    
    if (!req.session) {
        console.error('[session] req.session is unavailable during login');
        return res.status(500).json({ success: false, message: 'Session is not initialized' });
    }

     if (req.session.refreshToken) {
        await apiClient.post('/api/tenant/logout', { refreshToken: req.session.refreshToken }, {
            headers: { 
                [timestampHeaderName]: hmac.timestamp,
                [signatureHeaderName]: hmac.signature
            } 
            })
        .catch(() => {}); // best-effort — session dies either way
    }
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.status(200).json({ success: true });
    });
});

export default router;
router.post('/logout', async (req, res) => {
 
});