import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  res.json({ authenticated: !!req.session.jwt });
});

export default router;