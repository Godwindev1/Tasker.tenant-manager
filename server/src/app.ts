import './loadenv'
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { AuthRequired } from './middleware/authRelay';
import { errorHandler } from './middleware/errorHandler';
import tenantRegister from './routes/tenant-register'
import login from './routes/login'
import logout from './routes/logout'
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
import ApiKeyGenerate from './routes/GenerateApiKey'
import GetApiKeys from './routes/GetApiKeys'
import GetSettings from './routes/GetSettings'
import RevokeApiKey from './routes/RevokeAPiKey'
import Send2FATest from './routes/Send2FATest'
import Verify2FATest from './routes/Verify2FATest';
import GoogleLinkInit from './routes/Google-Link'
import RemoveGoogle from './routes/RemoveGoogle'
import PasswordLinkRouter from './routes/SettingPasswordLink'
import morgan from 'morgan';
import { sessionMiddleware } from './middleware/SessionConfig';
import { requireFreshToken } from './middleware/RequireRefreshToken';
import Session from './routes/Session';
const app = express();
app.use(cors({ origin: 'http://localhost:4200', credentials: true}));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));
app.use(sessionMiddleware);


app.use('/api/tenant/session', Session);
app.use('/api/tenant/register', tenantRegister);
app.use('/api/tenant/login', login);
app.use('/api/tenant/logout', logout);
app.use('/api/tenant/google', GoogleLogin);
app.use('/api/tenant/google-setup', Googlesetup);
app.use('/api/tenant/exchange-code', ExchangeCode);
app.use('/api/tenant/Enable2FA', AuthRequired, requireFreshToken, Enable2FA);
app.use('/api/tenant/Disable2FA', AuthRequired, requireFreshToken, Disable2FA);
app.use('/api/tenant/send-2fa-test', AuthRequired, requireFreshToken, Send2FATest);
app.use('/api/tenant/verify-2fa-test', AuthRequired, requireFreshToken, Verify2FATest);
app.use('/api/tenant/Send2FA', Send2FA);
app.use('/api/tenant/Verify2FA', Verify2FA);

// Password reset flow
app.use('/api/tenant/RequestResetPassword', RequestResetPassword);
app.use('/api/tenant/ResetPassword', ResetPassword);

app.use('/api/tenant/SendVerificationMail', SendVerificationMail);
app.use('/api/tenant/ConfirmEmail', ConfirmEmail);
app.use('/api/tenant/Api-keys/generate', AuthRequired, requireFreshToken, ApiKeyGenerate );
app.use('/api/tenant/Api-keys/GetKeys', AuthRequired, requireFreshToken, GetApiKeys );
app.use('/api/tenant/Api-keys', AuthRequired, requireFreshToken, RevokeApiKey );
app.use('/api/tenant/Settings', AuthRequired, requireFreshToken, GetSettings );
app.use('/api/tenant/Google/link', AuthRequired, requireFreshToken, GoogleLinkInit );
app.use('/api/tenant/Google/remove', AuthRequired, requireFreshToken, RemoveGoogle );
app.use('/api/tenant/Password', AuthRequired, requireFreshToken, PasswordLinkRouter );

app.use(errorHandler);
export default app;