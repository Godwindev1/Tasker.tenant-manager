import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

const router = Router();

const redirectHostAllowlist = process.env.PASSWORD_RESET_REDIRECT_HOST_ALLOWLIST
  ? process.env.PASSWORD_RESET_REDIRECT_HOST_ALLOWLIST.split(",").map(host => host.trim()).filter(Boolean)
  : [];

function isRedirectHostAllowed(uri: string): boolean {
  try {
    const parsedUrl = new URL(uri);
    const host = parsedUrl.hostname; // hostname excludes port and IPv6 brackets
    return redirectHostAllowlist.includes(host);
  } catch (error) {
    return false;
  }
}

interface RequestResetPasswordDTO {
  TenantAccountEmail: string;
  RedirectUri: string;
}

router.post("/", async (req, res, next) => {
  const { TenantAccountEmail, RedirectUri } = req.body as RequestResetPasswordDTO;

  if (!TenantAccountEmail || !RedirectUri) {
    return res.status(400).json({
      success: false,
      message: "TenantAccountEmail and RedirectUri are required.",
    });
  }

  if (!isRedirectHostAllowed(RedirectUri)) {
    return res.status(400).json({
      success: false,
      message:
        "RedirectUri host is not in the allowlist. Use an exact hostname match in PASSWORD_RESET_REDIRECT_HOST_ALLOWLIST.",
    });
  }

  const hmac = HMACsign("/api/tenant/RequestResetPassword", JSON.stringify(req.body));

  try {
    const { data } = await apiClient.post(
      "/api/tenant/RequestResetPassword",
      { TenantAccountEmail, RedirectUri },
      {
        headers: {
          [timestampHeaderName]: hmac.timestamp,
          [signatureHeaderName]: hmac.signature,
        },
      }
    );

    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
