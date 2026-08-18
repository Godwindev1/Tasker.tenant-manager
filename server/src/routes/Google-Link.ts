// routes/googleLink.ts
import { Router, Request, Response } from 'express';
import { apiClient } from '../services/apiclient';
import { HMACsign, timestampHeaderName, signatureHeaderName } from '../services/HMACSHA256Helper';

const router = Router({ mergeParams: true });

router.get('/', async (req: Request, res: Response) => {
  const path = '/api/tenant/google-link-init';
  const hmac = HMACsign(path, '');

  try {
    const { data } = await apiClient.post(path, '', {
      headers: {
        Authorization: `Bearer ${req.session.jwt}`,
        [timestampHeaderName]: hmac.timestamp,
        [signatureHeaderName]: hmac.signature
      }
    });

    return res.redirect(`${process.env.API_BASE_URL}/api/tenant/google-login-link?ticket=${encodeURIComponent(data.ticket)}`);
  }
  catch (err: any) {
    if (err.response?.status === 401) {
      return res.json({linkError: 'session_expired'});
    }
    return res.json({linkError: 'init_failed'});
 }
});

export default router;