// src/utils/hmacTestHelper.ts
import { createHmac } from 'crypto';

const HMAC_SECRET : string = process.env.TenantHmac_Secret ?? "";
export const timestampHeaderName : string = process.env.TimestampHeader ?? "";
export const signatureHeaderName : string = process.env.SignatureHeader ?? "";


export function HMACsign(path: string, body: string): { signature: string; timestamp: string } {
  const timestamp = Math.floor(Date.now() / 1000).toString();

  const payload = `${timestamp}.${path}.${body}`;

  const signature = createHmac('sha256', HMAC_SECRET)
    .update(payload, 'utf8')
    .digest('hex'); // already lowercase hex

  return { signature, timestamp };
}