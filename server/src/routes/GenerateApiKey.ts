
import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

interface Response {
    ApiKey: string;
}

const router = Router();

router.post("/", async (req, res, next ) => {

    const token = res.locals.token;
    const hmac = HMACsign('/api/tenant/api-key/generate', JSON.stringify(req.body));
    
    try {
    //remove body since enbdpoint does not need it 
    const { data } = await apiClient.post<Response>('/api/tenant/api-key/generate', req.body, {
      headers: { 
        Authorization: `Bearer ${token}`,
        [timestampHeaderName]: hmac.timestamp,
        [signatureHeaderName]: hmac.signature,
        authorization: `Bearer ${req.session.jwt}`
      },
    
    });

    res.json(data);
  } catch (err) { next(err); }

});

export default router;