// routes/apiKeys.ts
import { Router } from 'express';
import { apiClient } from '../services/apiclient';
import { HMACsign, timestampHeaderName, signatureHeaderName } from '../services/HMACSHA256Helper';

const router = Router({ mergeParams: true });

router.post('/:id/revoke', async (req, res) => {
  const { id } = req.params;
  
  const path = `/api/tenant/apikeys/${id}/revoke`;
  const hmac = HMACsign(path, '');

  try {
    const data = await apiClient.post(path, "", {
      headers: {
        Authorization: `Bearer ${req.session.jwt}`,
        [timestampHeaderName]: hmac.timestamp,
        [signatureHeaderName]: hmac.signature
      }
    });
    return res.status(200).json({ success: true });
  }
  catch (err: any) {
    if (err.response?.status === 404) {
      return res.status(404).json({ error: 'Key not found' });
    }
    return res.status(502).json({ error: 'Revoke failed' });
  }
  
});

export default router;