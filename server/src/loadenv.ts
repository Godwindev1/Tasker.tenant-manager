// src/loadEnv.ts
import path from 'path';

import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Recreate __filename and __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


dotenv.config({ path: path.resolve(__dirname, 'config/config.env') });
