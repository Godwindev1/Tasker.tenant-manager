import './loadenv'
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { authRelay } from './middleware/authRelay';
import { errorHandler } from './middleware/errorHandler';
import tenantRegister from './routes/tenant-register'
import morgan from 'morgan';

const app = express();
app.use(cors({ origin: 'http://localhost:4200', credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(authRelay);

app.use(morgan('dev'));
app.use('/api/tenant/register', tenantRegister)
//app.use('/api/auth', authRoutes);
//app.use('/api/keys', keysRoutes);
//app.use('/api/settings', settingsRoutes);

app.use(errorHandler);
export default app;