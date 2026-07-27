import { Request, Response, NextFunction } from 'express';

export function authRelay(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.tenant_jwt;
  //JWT is Packaged into authorization header 
  if (token) req.headers['authorization'] = `Bearer ${token}`;
  next();
}