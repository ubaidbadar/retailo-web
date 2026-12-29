import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, createHashRouter, RouterProvider, useRouteError } from 'react-router';
import { registerSW } from 'virtual:pwa-register';
import useAuthStore from './store/auth_store';
import ErrorBoundary from './ui/error_boundary';
import ToastContainer from './ui/toast_container';
import App from './app';
import toast from './utils/toast';

import './index.css';
import type Me from '@shared/me';
import api from './config/api';
import signInProviders from './config/sign_in_providers';
import getCache from './store/get_cache';
import useOutboxStore from './store/outbox_store';
import type OutboxState from './types/outbox_state';
import currentAddress from './utils/current_address';
import isDesktop from './utils/is_desktop';
import offlineDb from './utils/offline_db';
import syncOutbox from './utils/sync_outbox';
import { startAppearance } from './utils/apply_appearance';
import isRecoverableSessionError from './utils/is_recoverable_session_error';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element not found');
}


/** Tells the Windows app that the screen is up (its window title says so). */
function NativeStartupReady() {
  useEffect(() => {
    if (!isDesktop()) return;
    void import('@tauri-apps/api/core').then(({ invoke }) => invoke('native_desktop_ready')).catch((error) => console.error('Could not tell the Windows app that it is ready', error));
  }, []);
  return null;
}

const ErrorBoundaryWrapper = () => {
  const error = useRouteError();
  return  <ErrorBoundary error={error} />
}

// The Windows app's file is always index.html, so its pages go after the #: a refresh never asks for a missing file.
const router = (isDesktop() ? createHashRouter : createBrowserRouter)([
  {
    path: '*',
    element: <App />,
    errorElement: <ErrorBoundaryWrapper />,
  },
]);

// Opening the installed app again focuses this window: follow the link it came with, but keep unsaved work.
const launchQueue = (window as Window & {
  launchQueue?: { setConsumer: (consumer: (params: { targetURL: string }) => void) => void };
}).launchQueue;
if (!isDesktop()) launchQueue?.setConsumer(({ targetURL }) => {
  if (!targetURL) return;
  try {
    const target = new URL(targetURL);
    if (target.origin !== window.location.origin) return;
    const path = target.pathname === '/' && !target.search && !target.hash ? undefined : `${target.pathname}${target.search}${target.hash}`;
    if (!path) return;
    if (document.querySelector('form[data-dirty="true"]')) return;
    if (path !== `${window.location.pathname}${window.location.search}${window.location.hash}`) void router.navigate(path);
  } catch {
    // Ignore malformed or external launch targets.
  }
});

// Public sign-in configuration can load while the session and offline cache restore.
// The sign-in component consumes this exact request; authenticated POS pages do not prefetch it.
if (/^\/(login|signup|desktop-login)\/?$/i.test(currentAddress().pathname)) {
  void signInProviders.load().catch(() => {});
}

// Start: what this device saved last time (the answers screens showed, the outbox), then who is signed in. Without
// internet the last `/me` saved here keeps the person signed in, so the counter works offline.
Promise.all([getCache.load(), offlineDb.get<Pick<OutboxState, 'items' | 'savedIds'>>('outbox').then((saved) => saved && useOutboxStore.setState(saved))])
  .then(() => api.get<Me>('/me'))
  .then((res) => useAuthStore.getState().setMe(res.data))
  .catch(async (err) => {
    // A 401 was already handled by the api interceptor (signed out, or a locked terminal).
    if (useAuthStore.getState().me !== undefined) return;
    const recoverable = isRecoverableSessionError(err);
    const saved = recoverable ? await offlineDb.get<Me>('me') : undefined;
    if (recoverable) useOutboxStore.getState().setOnline(false);
    useAuthStore.getState().setMe(saved ?? null);
  })
  .finally(() => void syncOutbox());

startAppearance();

// Who is signed in is kept on the device for the next offline start; signing out forgets it and every saved answer.
useAuthStore.subscribe(() => {
  const { me } = useAuthStore.getState();
  if (me) void offlineDb.set('me', me);
  if (me === null) {
    void offlineDb.set('me', null);
    getCache.clear();
  }
});

// Back online: send what waited. While anything waits, try every 30 seconds too (the online event is not always fired).
let checkingConnection = false;
const recoverConnection = async () => {
  if (checkingConnection || !navigator.onLine || !useAuthStore.getState().me) return;
  checkingConnection = true;
  try {
    if (!useOutboxStore.getState().online) {
      const before = useAuthStore.getState().me;
      const { data } = await api.get<Me>('/me', { timeout: 10_000 });
      if (useAuthStore.getState().me !== before) return;
      useAuthStore.getState().setMe(data);
      useOutboxStore.getState().setOnline(true);
    }
    await syncOutbox();
  } catch {
    // A temporary backend outage may not trigger an operating-system online event.
  } finally { checkingConnection = false; }
};
window.addEventListener('online', () => void recoverConnection());
window.addEventListener('offline', () => useOutboxStore.getState().setOnline(false));
window.setInterval(() => void recoverConnection(), 30_000);


const UPDATE_CHECK_MS = 60 * 60 * 1000;

// The service worker keeps the built app on the device (production only). On the dev server it must not exist: one left
// from a production build on this address would keep serving that old build, so every normal refresh showed old code.
// The Windows app has its files in the installer, so it never uses one either.
if (import.meta.env.DEV || isDesktop()) {
  void navigator.serviceWorker?.getRegistrations().then((registrations) => registrations.forEach((registration) => void registration.unregister()));
} else {
  const updateServiceWorker = registerSW({
    onNeedRefresh() {
      toast.info('A new version is ready.', { label: 'Update', onClick: () => void updateServiceWorker(true) });
    },
    onRegisteredSW(_url, registration) {
      if (registration) window.setInterval(() => void registration.update(), UPDATE_CHECK_MS);
    },
  });
}

createRoot(rootElement).render(
  <StrictMode>
    <NativeStartupReady />
    <ToastContainer />
    <RouterProvider router={router} />
  </StrictMode>,
);
