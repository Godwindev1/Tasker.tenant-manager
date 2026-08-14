import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

interface VerifyTestBody {
  Code: string;
}

const router = Router();

router.post("/", async (req, res, next) => {
  const token = req.session.jwt;
  const body: VerifyTestBody = { Code: req.body.Code };
  const hmac = HMACsign('/api/tenant/verify-2fa-test', JSON.stringify(body));

  try {
    const { data } = await apiClient.post('/api/tenant/verify-2fa-test', body, {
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