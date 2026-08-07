import { Request, Response, NextFunction } from 'express';


export function AuthRequired(req: Request, res: Response, next: NextFunction) {
  if (!req.session.jwt) return res.status(401).json({ error: 'Not authenticated' });
    
  res.locals.token = req.session.jwt; 

  //used as const token = res.locals.token; headers: { 
  // Authorization: `Bearer ${token}`,
  next();
}

