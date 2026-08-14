import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

const router = Router();


//TEST IF ROUTER LINK NAVS REDIRECTS TO LOGIN AFTER Reset 
router.get("/", async (req, res, next) => {
  if (!req.session.jwt) {
    return res.json({ authenticated: false });
  }

  const hmac = HMACsign('/api/tenant/verify', "");

  try {
    await apiClient.get('/api/tenant/verify',  {
      headers: {
        Authorization: `Bearer ${req.session.jwt}`,
        [timestampHeaderName]: hmac.timestamp,
        [signatureHeaderName]: hmac.signature,
      },
    });
    res.json({ authenticated: true });
  } catch (err) { next(err); }
});

export default router;