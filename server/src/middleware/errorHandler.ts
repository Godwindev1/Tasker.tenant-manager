import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  console.error(`[${req.method}] ${req.path} →`, err.response?.data || err.message);

  if (err.response?.headers?.['x-auth-reason'] === 'token-revoked') {
    req.session.destroy(() => {
      res.status(401).json({ reason: 'token-revoked' });
    });
    return;
  }

  const status = 500;
  res.status(status).json('Internal server error');
}