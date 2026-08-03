import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
    console.error(`[${req.method}] ${req.path} →`, err.response?.data || err.message);
    const status =  500;
    res.status(status).json( 'Internal server error' );
}