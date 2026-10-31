// Compatibility bridge: one push provider, no second SDK initialization.
export async function initNotifications(app, db, user, role) {
  window.didierCurrentUserId = user?.uid || '';
  window.didierCurrentUserRole = role || '';
  if (typeof window.moventraEnablePush !== 'function') throw new Error('Notifications non chargées. Réessayez dans quelques secondes.');
  return window.moventraEnablePush();
}
export async function showLocalNotification(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration) await registration.showNotification(title, {body, icon:'logo.jpeg'});
    else new Notification(title, {body, icon:'logo.jpeg'});
    return true;
  } catch (error) { console.warn('Notification locale indisponible', error); return false; }
}
