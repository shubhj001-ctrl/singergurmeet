import { createApp } from '../server/app.mjs';

const app = createApp({ serveStatic: false });

export default function handler(req, res) {
  const parsed = new URL(req.url || '/', 'http://localhost');
  const subPath = parsed.searchParams.get('__sgj_path');
  if (subPath !== null) {
    parsed.searchParams.delete('__sgj_path');
    const qs = parsed.searchParams.toString();
    req.url = `/api/${subPath.replace(/^\/+/, '')}${qs ? `?${qs}` : ''}`;
  }
  return app(req, res);
}
