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
import Enable2FA from './routes/Enable2FA'
import Disable2FA from './routes/Disable2FA'
import Send2FA from './routes/Send-2FA-verification'
import Verify2FA from './routes/Verify-2FA'
import SendVerificationMail from './routes/SendVerificationMail'
import ConfirmEmail from './routes/Confirm-email'
import RequestResetPassword from './routes/RequestResetPassword'
import ResetPassword from './routes/ResetPassword'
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
app.use('/api/tenant/exchange-code', ExchangeCode);
//2FA IS STILL IN NEED OF TESTINGS SINCE IT MUST BE ENABLED FROM A LOGGED IN ACCOUNT WHEN DONE REMOVE THIS MESSAGE (NOT DONE)
app.use('/api/tenant/Enable2FA', AuthRequired, Enable2FA);
app.use('/api/tenant/Disable2FA', AuthRequired, Disable2FA);
app.use('/api/tenant/Send2FA', AuthRequired, Send2FA);
app.use('/api/tenant/Verify2FA', AuthRequired, Verify2FA);

// Password reset flow
app.use('/api/tenant/RequestResetPassword', RequestResetPassword);
app.use('/api/tenant/ResetPassword', ResetPassword);

//ALSO IN NEED OF TESTING 
app.use('/api/tenant/SendVerificationMail', SendVerificationMail);
app.use('/api/tenant/ConfirmEmail', ConfirmEmail);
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