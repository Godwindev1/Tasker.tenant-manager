import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

const router = Router();

interface ResetPasswordDTO {
  userId: string;
  resetToken: string;
  NewPassword: string;
}

router.post("/", async (req, res, next) => {
  const { userId, resetToken, NewPassword } = req.body as ResetPasswordDTO;

  if (!userId || !resetToken || !NewPassword) {
    return res.status(400).json({
      success: false,
      message: "accountID, ResetToken, and NewPassword are required.",
    });
  }

  const hmac = HMACsign("/api/tenant/ResetPassword", JSON.stringify(req.body));

  try {
    const { data } = await apiClient.post(
      "/api/tenant/ResetPassword",
      { userId: userId, resetToken: resetToken, NewPassword: NewPassword },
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
