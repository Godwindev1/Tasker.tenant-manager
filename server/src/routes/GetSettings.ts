import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

interface SignInMethodStatusDto {
  method: string;
  isConnected: boolean;
  canRemove: boolean;
}

interface SettingsReturnDto {
  emailAddress: string;
  emailVerified: boolean
  returnedTenantID: string;
  is2FAEnabled: boolean;
  signInMethods: SignInMethodStatusDto[];
  LastLoginAt: string
  LastLoginIp?: string;
}

const router = Router();

router.get("/", async (req, res, next) => {
  const token = res.locals.token;
  const hmac = HMACsign('/api/tenant/SettingsDashboard', "");

  try {
    const { data } = await apiClient.get<SettingsReturnDto>('/api/tenant/SettingsDashboard', {
      headers: {
        Authorization: `Bearer ${token}`,
        [timestampHeaderName]: hmac.timestamp,
        [signatureHeaderName]: hmac.signature,
      },
    });
    console.log("Result Settings: ", data);
    res.json(data);
  } catch (err) { next(err); }
});

export default router;