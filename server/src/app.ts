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
import RevokeApiKey from './routes/RevokeAPiKey'
import morgan from 'morgan';
import { sessionMiddleware } from './middleware/SessionConfig';
import { requireFreshToken } from './middleware/RequireRefreshToken';
import router from './routes/ResetPassword';
const app = express();
app.use(cors({ origin: 'http://localhost:4200', credentials: true}));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));
app.use(sessionMiddleware);


app.use("/api/tenant/session", router.get('/', (req, res) => {
  res.json({ authenticated: !!req.session.jwt });
}));

app.use('/api/tenant/register', tenantRegister);
app.use('/api/tenant/login', login);
app.use('/api/tenant/logout', logout);
app.use('/api/tenant/google', GoogleLogin);
app.use('/api/tenant/google-setup', Googlesetup);
app.use('/api/tenant/exchange-code', ExchangeCode);
//2FA IS STILL IN NEED OF TESTINGS SINCE IT MUST BE ENABLED FROM A LOGGED IN ACCOUNT WHEN DONE REMOVE THIS MESSAGE (DONE) Comment Removed in Next commit 
app.use('/api/tenant/Enable2FA', AuthRequired, requireFreshToken, Enable2FA);
app.use('/api/tenant/Disable2FA', AuthRequired, requireFreshToken, Disable2FA);
app.use('/api/tenant/Send2FA', Send2FA);
app.use('/api/tenant/Verify2FA', Verify2FA);

// Password reset flow
app.use('/api/tenant/RequestResetPassword', RequestResetPassword);
app.use('/api/tenant/ResetPassword', ResetPassword);

//ALSO IN NEED OF TESTING 
app.use('/api/tenant/SendVerificationMail', SendVerificationMail);
app.use('/api/tenant/ConfirmEmail', ConfirmEmail);
app.use('/api/tenant/Api-keys/generate', AuthRequired, requireFreshToken, ApiKeyGenerate );
app.use('/api/tenant/Api-keys/GetKeys', AuthRequired, requireFreshToken, GetApiKeys );
app.use('/api/tenant/Api-keys', AuthRequired, requireFreshToken, RevokeApiKey );

app.use(errorHandler);
export default app;