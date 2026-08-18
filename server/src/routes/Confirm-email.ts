
import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

const router = Router();

router.post("/", async (req, res, next ) => {

    console.log(`Path:${apiClient.defaults.baseURL}`);
    const hmac = HMACsign('/api/tenant/verify-email-otp', JSON.stringify(req.body));

    try {
    const { data } = await apiClient.post('/api/tenant/verify-email-otp', req.body, {
      headers: { 
        Authorization: `Bearer ${req.session.jwt}`,
        [timestampHeaderName]: hmac.timestamp,
        [signatureHeaderName]: hmac.signature
      },

    
    });
    res.json(data);
  } catch (err) { next(err); }

});

export default router;