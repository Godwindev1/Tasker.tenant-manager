import { Request, Response, NextFunction } from 'express';


export function AuthRequired(req: Request, res: Response, next: NextFunction) {
  if (!req.session.jwt) return res.status(401).json({ error: 'Not authenticated' });
  req.headers.authorization = `Bearer ${req.session.jwt}`;
  next();
}

