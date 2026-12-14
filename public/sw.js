// Shows push notifications, also when the site is closed.
self.addEventListener("push", (e) => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(d.title || "Niyonsaba Emery", {
    body: d.body, icon: "/assets/images/icon-192.png", badge: "/assets/images/icon-192.png", data: d.url || "/",
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow(e.notification.data));
});
