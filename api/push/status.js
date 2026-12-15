import { getDeviceToken, readDevice } from '../_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  try {
    const token = getDeviceToken(req);
    const device = await readDevice(token);
    const state = device.state;
    const serverReady = Boolean(
      process.env.VAPID_PUBLIC_KEY &&
      process.env.VAPID_PRIVATE_KEY &&
      process.env.VAPID_SUBJECT &&
      process.env.BLOB_READ_WRITE_TOKEN
    );
    return res.status(200).json({
      ok: true,
      serverReady,
      registered: Boolean(state && state.subscription && state.subscription.endpoint),
      remindersEnabled: Boolean(state && state.settings && state.settings.enabled),
      taskCount: Array.isArray(state && state.tasks) ? state.tasks.filter(task => task.enabled !== false).length : 0,
      timezone: state && state.timezone ? state.timezone : null,
      lastSync: state && state.updatedAt ? state.updatedAt : null
    });
  } catch (error) {
    console.error('push status error', error);
    return res.status(500).json({ error: error.message || 'Could not read background reminder status.' });
  }
}
