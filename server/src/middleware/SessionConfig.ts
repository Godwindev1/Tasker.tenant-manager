// session.config.ts
import session from 'express-session';


declare module 'express-session' {
  interface SessionData {
    jwt: string;
    jwtExpiresAt: number;      // epoch ms, so BFF knows when to refresh
    refreshToken: string;
    pending2FAemail: string;
  }
}

const sessionSecret = process.env.SESSION_SECRET ?? 'dev-secret-change-me';

console.log('[session] env check', {
  SESSION_SECRET: process.env.SESSION_SECRET ? 'set' : 'missing',
  usingFallback: !process.env.SESSION_SECRET && !process.env.SECRET_KEY
});

// TODO: Replace MemoryStore with connect-redis + ioredis for production.
// MemoryStore leaks memory over time and won't work across multiple
// instances/load-balanced deployments — dev/single-instance only.
export const sessionMiddleware = session({
  // store: undefined -> defaults to in-memory MemoryStore
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,       // TODO: set true once served over HTTPS
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 30  //currently 30 days same as DB refresh Token TODO: Should be SLiding period as suggested by CLAUDE
  }
});