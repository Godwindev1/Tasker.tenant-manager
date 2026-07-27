// src/index.js
import 'dotenv/config';
import app from './app.ts';

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`BFF running on http://localhost:${PORT}`);
});