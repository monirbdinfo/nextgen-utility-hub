/**
 * Offline support and "Install app". The service worker (built by build/pwa.ts) keeps only this
 * site's own files in Cache Storage so the tools open without a connection; it stores no data
 * the user enters. It is registered in production builds only.
 */
import { appBase } from '../router/router';

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
let started = false;

function notify(): void {
  for (const fn of listeners) fn();
}

/** Start listening for the browser's install offer, and register the service worker. */
export function initPwa(register = import.meta.env.PROD): void {
  if (started) return;
  started = true;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // show our own button instead of the browser's mini-infobar
    deferred = e as InstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    notify();
  });
  if (!register || !('serviceWorker' in navigator)) return;
  const base = appBase();
  const start = (): void =>
    void navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {
      /* offline support is optional: the site works the same without it */
    });
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}

/** True while the browser offers to install the site as an app. */
export function canInstall(): boolean {
  return deferred !== null;
}

/** Calls `fn` when the install offer appears or goes away. Returns an unsubscribe function. */
export function onInstallChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Shows the browser's install dialog. Resolves to true when the user accepted. */
export async function promptInstall(): Promise<boolean> {
  const event = deferred;
  if (!event) return false;
  deferred = null;
  notify();
  await event.prompt();
  return (await event.userChoice).outcome === 'accepted';
}

/** For tests: forget the install offer and listeners. */
export function resetPwaForTests(): void {
  deferred = null;
  listeners.clear();
}
