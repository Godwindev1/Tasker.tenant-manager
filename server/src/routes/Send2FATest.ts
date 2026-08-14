import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

const router = Router();

router.post("/", async (req, res, next) => {
  const token = res.locals.token;
  const hmac = HMACsign('/api/tenant/send-2fa-test', "");

  try {
    const { data } = await apiClient.post('/api/tenant/send-2fa-test', "", {
      headers: {
        Authorization: `Bearer ${token}`,
        [timestampHeaderName]: hmac.timestamp,
        [signatureHeaderName]: hmac.signature,
      },
    });

    res.json(data);
  } catch (err) { next(err); }
});

export default router;