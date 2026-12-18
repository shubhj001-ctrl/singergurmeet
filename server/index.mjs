import 'dotenv/config';
import { createApp } from './app.mjs';

const PORT = Number(process.env.API_PORT || process.env.PORT || 4173);
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || '';

if (!ADMIN_PASSCODE) {
  console.warn('[warn] ADMIN_PASSCODE is not set in .env — admin login will reject all attempts.');
}

const app = createApp({ serveStatic: true });

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Singer Gurmeet server running at http://127.0.0.1:${PORT}`);
});
