import { getDeviceToken, readDevice, writeDevice } from '../_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  try {
    const token = getDeviceToken(req);
    const body = req.body || {};
    const sub = body.subscription;
    if (!sub || typeof sub.endpoint !== 'string' || !sub.endpoint.startsWith('https://') || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) {
      return res.status(400).json({ error: 'A valid browser push subscription is required.' });
    }
    const device = await readDevice(token);
    const state = device.state || { tasks: [], settings: { enabled: true, time: '08:00' }, sent: [] };
    state.subscription = sub;
    state.timezone = typeof body.timezone === 'string' ? body.timezone.slice(0, 80) : 'Asia/Kolkata';
    state.updatedAt = new Date().toISOString();
    await writeDevice(device.id, state);
    return res.status(200).json({ ok: true, subscribed: true });
  } catch (error) {
    console.error('push subscribe error', error);
    return res.status(500).json({ error: error.message || 'Could not save push subscription.' });
  }
}
