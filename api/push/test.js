import { getDeviceToken, readDevice, sendWebPush, writeDevice } from '../_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  try {
    const token = getDeviceToken(req);
    const device = await readDevice(token);
    if (!device.state || !device.state.subscription) return res.status(409).json({ error: 'Background push is not enabled on this device yet.' });
    await sendWebPush(device.state.subscription, {
      title: 'Sprout background test',
      body: 'Background push is connected. Your plant reminders can arrive when the tab is closed.',
      tag: 'sprout-background-test',
      url: '/#notifications'
    });
    return res.status(200).json({ ok: true });
  } catch (error) {
    if (error.statusCode === 404 || error.statusCode === 410) {
      try {
        const token = getDeviceToken(req);
        const device = await readDevice(token);
        if (device.state) { device.state.subscription = null; await writeDevice(device.id, device.state); }
      } catch (_) { }
      return res.status(410).json({ error: 'The browser push subscription expired. Enable background reminders again.' });
    }
    console.error('push test error', error);
    return res.status(500).json({ error: error.message || 'Could not send the test push.' });
  }
}
