import { Router } from "express";
import { apiClient } from "../services/apiclient";
import { HMACsign, timestampHeaderName, signatureHeaderName } from "../services/HMACSHA256Helper";

const router = Router();


interface RequestResetPasswordDTO {
  email: string;
}

router.post("/", async (req, res, next) => {
  const { email } = req.body as RequestResetPasswordDTO;
  if (!email ) {
    return res.status(400).json({
      success: false,
      message: "Email is required.",
    });
  }

  const hmac = HMACsign("/api/tenant/RequestResetPassword", JSON.stringify(req.body));

  try {
    const { data } = await apiClient.post(
      "/api/tenant/RequestResetPassword",
      req.body,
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
