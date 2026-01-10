self.addEventListener('push', function(event) {
  let data = {}
  try { data = event.data ? event.data.json() : {} } catch (e) {}
  const title = data.title || 'Notification'
  const options = {
    body: data.body || '',
    icon: '/logo.png',
    data,
  }
  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', function(event) {
  event.notification.close()
  const target = dataUrlFromPayload(event.notification.data)
  event.waitUntil(clients.openWindow(target))
})

function dataUrlFromPayload(data) {
  if (data && data.url) return data.url
  return '/dashboard'
}
