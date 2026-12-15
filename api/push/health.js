import { list } from '@vercel/blob';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET.' });
  let storageReady = false;
  let storageError = null;
  try {
    await list({ prefix: 'sprout-reminders/', limit: 1 });
    storageReady = true;
  } catch (error) {
    storageError = error.message || 'Storage check failed';
    console.error('Sprout storage health check failed', error);
  }
  const pushKeysReady = !!(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY && process.env.VAPID_SUBJECT);
  const ok = storageReady && pushKeysReady;
  return res.status(ok ? 200 : 503).json({
    ok,
    storageReady,
    pushKeysReady,
    scheduleConfigured: true,
    checkInterval: '15 minutes'
  });
}
