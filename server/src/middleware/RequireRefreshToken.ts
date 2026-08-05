// requireFreshToken.ts
import { Request, Response, NextFunction } from 'express';
import { ensureFreshAccessToken } from '../services/TokenManager';

export async function requireFreshToken(req: Request, res: Response, next: NextFunction) {
  try {
    req.session.jwt = await ensureFreshAccessToken(req);
    next();
  } catch (err) {
    res.status(401).json({ error: 'Session expired, please log in again.' });
  }
}