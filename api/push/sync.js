import { getDeviceToken, readDevice, writeDevice } from '../_lib.js';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED = new Set(['water', 'fert', 'prune', 'repot']);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  try {
    const token = getDeviceToken(req);
    const body = req.body || {};
    if (!Array.isArray(body.tasks) || body.tasks.length > 500) return res.status(400).json({ error: 'Invalid task list.' });
    const device = await readDevice(token);
    if (!device.state || !device.state.subscription) return res.status(409).json({ error: 'Enable background push before syncing schedules.' });
    const tasks = body.tasks.filter(t => t && ALLOWED.has(t.type) && DATE_RE.test(t.next) && typeof t.id === 'string')
      .map(t => ({
        id: t.id.slice(0, 80),
        plantName: String(t.plantName || 'Your plant').slice(0, 100),
        type: t.type,
        next: t.next,
        enabled: t.enabled !== false
      }));
    const settings = body.settings || {};
    device.state.tasks = tasks;
    device.state.settings = {
      enabled: settings.enabled !== false,
      time: /^([01]\d|2[0-3]):[0-5]\d$/.test(settings.time || '') ? settings.time : '08:00'
    };
    device.state.timezone = typeof body.timezone === 'string' ? body.timezone.slice(0, 80) : (device.state.timezone || 'Asia/Kolkata');
    device.state.updatedAt = new Date().toISOString();
    await writeDevice(device.id, device.state);
    return res.status(200).json({ ok: true, syncedTasks: tasks.length, timezone: device.state.timezone });
  } catch (error) {
    console.error('push sync error', error);
    return res.status(500).json({ error: error.message || 'Could not sync reminders.' });
  }
}
