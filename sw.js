/* Sprout service worker: native background push and notification clicks. */
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('push', event => {
  let message = {};
  try { message = event.data ? event.data.json() : {}; } catch (_) {
    try { message = { body: event.data.text() }; } catch (_) { message = {}; }
  }
  const title = message.title || 'Sprout plant reminder';
  const options = {
    body: message.body || 'A plant needs your attention.',
    tag: message.tag || ('sprout-' + Date.now()),
    renotify: true,
    requireInteraction: true,
    data: { url: message.url || '/#notifications' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/#dashboard';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
    for (const client of clients) {
      if ('focus' in client) {
        client.navigate(target);
        return client.focus();
      }
    }
    return self.clients.openWindow(target);
  }));
});
