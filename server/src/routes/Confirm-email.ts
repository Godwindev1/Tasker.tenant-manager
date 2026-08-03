
import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

const router = Router();

router.post("/", async (req, res, next ) => {

    console.log(`Path:${apiClient.defaults.baseURL}`);
    const hmac = HMACsign('/api/tenant/confirm-email', JSON.stringify(req.body));
    
     const { userId, token } = req.query;

    try {
    //remove body since enbdpoint does not need it 
    const { data } = await apiClient.post('/api/tenant/confirm-email', {
      params: {
        userId: userId,
        token: token
      },
      headers: { 
        [timestampHeaderName]: hmac.timestamp,
        [signatureHeaderName]: hmac.signature
      },

    
    });
    res.json(data);
  } catch (err) { next(err); }

});

export default router;