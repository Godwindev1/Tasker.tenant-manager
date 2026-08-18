// routes/settingsPassword.ts
import { Router, Request, Response } from 'express';
import { apiClient } from '../services/apiclient';
import { HMACsign, timestampHeaderName, signatureHeaderName } from '../services/HMACSHA256Helper';

const router = Router({ mergeParams: true });

/**
 * Link Password — authenticated Settings action.
 * Calls RequestResetPassword with the tenant's own email + JWT, so the
 * API resolves isSelfAuthenticated=true and returns { userId, resetToken }
 * directly (no email round trip) instead of the anonymous email-based flow.
 */
router.post('/link-password', async (req: Request, res: Response) => {
  const path = '/api/tenant/RequestResetPassword';
  const body = JSON.stringify(req.body);
  const hmac = HMACsign(path, body);

  try {
    const { data } = await apiClient.post(path, body, {
      headers: {
        Authorization: `Bearer ${req.session.jwt}`,
        [timestampHeaderName]: hmac.timestamp,
        [signatureHeaderName]: hmac.signature,
        'Content-Type': 'application/json'
      }
    });

    return res.json(data);
  }
  catch (err: any) {
    if (err.response?.status === 401) {
      return res.json({ linkError: 'session_expired' });
    }
    return res.json({ linkError: 'link_password_failed' });
  }
});

/**
 * Remove Password — authenticated Settings action.
 */
router.post('/remove-password', async (req: Request, res: Response) => {
  const path = '/api/tenant/remove-password';
  const hmac = HMACsign(path, '');

  try {
    const { data } = await apiClient.post(path, '', {
      headers: {
        Authorization: `Bearer ${req.session.jwt}`,
        [timestampHeaderName]: hmac.timestamp,
        [signatureHeaderName]: hmac.signature
      }
    });

    return res.json(data);
  }
  catch (err: any) {
    if (err.response?.status === 401) {
      return res.json({ removeError: 'session_expired' });
    }
    return res.json({ removeError: 'remove_password_failed' });
  }
});

export default router;