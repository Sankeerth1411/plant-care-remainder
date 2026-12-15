import { handleSchedule } from '@vercel/schedules';
import { allDevices, localClock, sendWebPush, writeDevice } from '../../_lib.js';

async function deliverDueReminders() {
  const records = await allDevices();
  const result = { devices: records.length, sent: 0, expired: 0, failed: 0 };
  for (const record of records) {
    const state = record.state;
    if (!state.subscription || !state.settings || !state.settings.enabled) continue;
    let clock;
    try { clock = localClock(state.timezone); } catch (error) {
      console.error('Invalid reminder timezone for device', record.id, error);
      continue;
    }
    const reminderTime = state.settings.time || '08:00';
    if (clock.time < reminderTime) continue;
    state.sent = Array.isArray(state.sent) ? state.sent : [];
    let changed = false;
    for (const task of (state.tasks || [])) {
      if (!task.enabled || !task.next || task.next > clock.date) continue;
      const deliveryId = task.id + ':' + task.next;
      if (state.sent.includes(deliveryId)) continue;
      const label = ({ water: 'Watering', fert: 'Fertilizing', prune: 'Pruning', repot: 'Repotting' })[task.type] || 'Plant care';
      const overdue = task.next < clock.date;
      try {
        await sendWebPush(state.subscription, {
          title: label + (overdue ? ' overdue' : ' reminder'),
          body: String(task.plantName || 'Your plant') + (overdue ? ' is overdue for care.' : ' is due for care today.'),
          tag: 'sprout-' + deliveryId,
          url: '/#notifications'
        });
        state.sent.push(deliveryId);
        result.sent += 1;
        changed = true;
      } catch (error) {
        if (error.statusCode === 404 || error.statusCode === 410) {
          state.subscription = null;
          result.expired += 1;
          changed = true;
          break;
        }
        result.failed += 1;
        console.error('Push delivery failed for device', record.id, error);
      }
    }
    state.sent = state.sent.slice(-600);
    if (changed) {
      state.updatedAt = new Date().toISOString();
      await writeDevice(record.id, state);
    }
  }
  console.log('Sprout reminder run', result);
  return result;
}

export const POST = handleSchedule(async () => {
  await deliverDueReminders();
});
