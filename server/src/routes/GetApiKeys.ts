
import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

interface ApiKeyDto {
  id: string;
  keyPrefix: string;
  keyName: string;
  lastFour: string;
  createdAt: string;      // ISO string over the wire
  expiryDate: string;
  revokedAt: string;
  lastUsedAt: string | null;
  isRevoked: boolean;
  isActive: boolean;
}

const router = Router();

router.get("/", async (req, res, next ) => {

    const token = res.locals.token;
    const hmac = HMACsign('/api/tenant/api-key/GetKeys', "");
    
    try {
    //remove body since enbdpoint does not need it 
    const { data } = await apiClient.get<Array<ApiKeyDto>>('/api/tenant/api-key/GetKeys', {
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