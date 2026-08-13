import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

const router = Router();

router.post("/", async (req, res, next ) => {
    const token = res.locals.token;
    console.log(`Path:${apiClient.defaults.baseURL}`);
    const hmac = HMACsign('/api/tenant/Enable2FA', JSON.stringify(req.body));
    
    try {
    const { data } = await apiClient.post('/api/tenant/Enable2FA', req.body, {
      headers: { 
        Authorization: `Bearer ${token}`,
        [timestampHeaderName]: hmac.timestamp,
        [signatureHeaderName]: hmac.signature
      },
    
    });
    res.json(data);
  } catch (err) { next(err); }

});

export default router;