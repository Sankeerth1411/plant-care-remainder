import { createHash } from 'node:crypto';
import { get, put, list } from '@vercel/blob';
import webPush from 'web-push';

const PREFIX = 'sprout-reminders/';
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;

export function getDeviceToken(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!tokenPattern.test(token)) throw new Error('A valid device token is required.');
  return token;
}
export function idForToken(token) {
  return createHash('sha256').update(token).digest('hex');
}
function pathnameForId(id) {
  return PREFIX + id + '.json';
}
export async function readDeviceById(id) {
  try {
    const result = await get(pathnameForId(id), { access: 'private' });
    if (!result) return null;
    const content = await new Response(result.stream).text();
    return JSON.parse(content);
  } catch (error) {
    if (error && (error.status === 404 || error.statusCode === 404 || error.code === 'blob_not_found')) return null;
    throw error;
  }
}
export async function readDevice(token) {
  const id = idForToken(token);
  return { id, state: await readDeviceById(id) };
}
export async function writeDevice(id, state) {
  await put(pathnameForId(id), JSON.stringify(state), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 0
  });
}
export async function allDevices() {
  const items = [];
  let cursor;
  do {
    const page = await list({ prefix: PREFIX, limit: 1000, cursor });
    items.push(...(page.blobs || []));
    cursor = page.cursor;
  } while (cursor);
  const records = [];
  for (const item of items) {
    const name = item.pathname.slice(PREFIX.length).replace(/\.json$/, '');
    if (!/^[a-f0-9]{64}$/.test(name)) continue;
    const state = await readDeviceById(name);
    if (state) records.push({ id: name, state });
  }
  return records;
}
export async function sendWebPush(subscription, payload) {
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY || !process.env.VAPID_SUBJECT) {
    throw new Error('Web Push server keys are not configured.');
  }
  webPush.setVapidDetails(process.env.VAPID_SUBJECT, process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  return webPush.sendNotification(subscription, JSON.stringify(payload), {
    TTL: 300,
    urgency: 'high'
  });
}
export function localClock(timezone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone || 'Asia/Kolkata',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date());
  const values = {};
  for (const part of parts) if (part.type !== 'literal') values[part.type] = part.value;
  return {
    date: values.year + '-' + values.month + '-' + values.day,
    time: values.hour + ':' + values.minute
  };
}
