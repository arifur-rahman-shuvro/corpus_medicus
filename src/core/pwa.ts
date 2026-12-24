/** Service worker registration, the update prompt and the install offer. Runs on every page. */
export interface InstallPrompt extends Event {
  prompt(): Promise<void>;
}
declare global {
  interface Window {
    cmInstall?: InstallPrompt | undefined;
  }
}

addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  window.cmInstall = event as InstallPrompt;
  dispatchEvent(new Event('cm:installable'));
});

function offer(worker: ServiceWorker): void {
  const bar = document.getElementById('update');
  if (!bar) return;
  bar.hidden = false;
  bar.querySelector('button')!.onclick = () => {
    // Reload only because the learner asked, once the new version has taken over.
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    worker.postMessage({ type: 'SKIP_WAITING' });
  };
}

export async function register(base: string): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  const registration = await navigator.serviceWorker.register(`${base}sw.js`, { scope: base });
  if (!registration) return;
  if (registration.waiting && navigator.serviceWorker.controller) offer(registration.waiting);
  registration.addEventListener('updatefound', () => {
    const worker = registration.installing;
    worker?.addEventListener('statechange', () => {
      if (worker.state === 'installed' && navigator.serviceWorker.controller) offer(worker);
    });
  });
}
