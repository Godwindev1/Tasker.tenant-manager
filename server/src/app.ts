import './loadenv'
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { AuthRequired } from './middleware/authRelay';
import { errorHandler } from './middleware/errorHandler';
import tenantRegister from './routes/tenant-register'
import login from './routes/login'
import GoogleLogin from './routes/google-login'
import Googlesetup from './routes/google-setup'
import ExchangeCode from './routes/google-exchange-code'
import morgan from 'morgan';
import { sessionMiddleware } from './middleware/SessionConfig';

const app = express();
app.use(cors({ origin: 'http://localhost:4200', credentials: true}));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));
app.use(sessionMiddleware);

app.use('/api/tenant/register', tenantRegister);
app.use('/api/tenant/login', login);
app.use('/api/tenant/google', GoogleLogin);
app.use('/api/tenant/google-setup', Googlesetup);
app.use('/api/tenant/exchange-code', ExchangeCode)
//app.use('/api/auth', authRoutes);
app.use('/api/keys', AuthRequired, () => {} );
//app.use('/api/settings', settingsRoutes);

//temorary placeholder
app.post('/auth/logout', (req, res) => {
  if (!req.session) {
    return res.status(500).json({ success: false, message: 'Session is not initialized' });
  }

  req.session.destroy(() => res.json({ success: true }));
});

app.use(errorHandler);


export default app;